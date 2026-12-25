import { useEffect, useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Ban, CheckCircle2, Flag, Package, ShieldCheck, Trash2, Users } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { AdminStats, Listing, Profile, Report } from '../types';
import { Badge } from '../components/common/Badge';
import { formatDate, formatListingPrice, timeAgo } from '../utils/format';

export function AdminPage() {
  const { session } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<Profile[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [tab, setTab] = useState<'overview' | 'reports' | 'listings' | 'users'>('overview');

  const loadAll = async () => {
    if (!session) return;
    try {
      const [s, u, l, r] = await Promise.all([
        api.getAdminStats(session.userId),
        api.getAllUsers(session.userId),
        api.getAllListingsAdmin(session.userId),
        api.getReports(session.userId),
      ]);
      setStats(s);
      setUsers(u);
      setListings(l);
      setReports(r);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Admin access denied.');
    }
  };

  useEffect(() => {
    void loadAll();
  }, [session]);

  const handleToggleSuspend = async (targetId: string) => {
    if (!session) return;
    try {
      await api.toggleUserSuspension(session.userId, targetId);
      toast.success('User status updated.');
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update user.');
    }
  };

  const handleResolveReport = async (reportId: string, status: Report['status'], remove = false) => {
    if (!session) return;
    await api.resolveReport(session.userId, reportId, status, remove);
    toast.success(remove ? 'Listing removed & report resolved.' : 'Report updated.');
    await loadAll();
  };

  const handleRemoveListing = async (listingId: string) => {
    if (!session) return;
    await api.updateListing(listingId, session.userId, { status: 'removed' });
    toast.success('Listing removed by moderation.');
    await loadAll();
  };

  return (
    <div className="container-page py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-plum-light px-3 py-1 text-xs font-semibold text-plum">
            <ShieldCheck className="h-3.5 w-3.5" /> Admin Moderation
          </span>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">
            CampusSwap Control Panel
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {(['overview', 'reports', 'listings', 'users'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition-colors ${
                tab === t ? 'bg-plum text-white' : 'border border-border bg-surface text-ink-muted hover:text-ink'
              }`}
            >
              {t}
              {t === 'reports' && stats && stats.pendingReports > 0 ? ` (${stats.pendingReports})` : ''}
            </button>
          ))}
        </div>
      </div>

      {tab === 'overview' && stats && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="card-editorial p-5">
              <Users className="h-5 w-5 text-plum" />
              <p className="mt-3 text-2xl font-bold text-ink">{stats.totalUsers}</p>
              <p className="text-xs text-ink-muted">Registered Students</p>
            </div>
            <div className="card-editorial p-5">
              <Package className="h-5 w-5 text-sage-dark" />
              <p className="mt-3 text-2xl font-bold text-ink">{stats.activeListings}</p>
              <p className="text-xs text-ink-muted">Active Listings ({stats.totalListings} total)</p>
            </div>
            <div className="card-editorial p-5">
              <CheckCircle2 className="h-5 w-5 text-terracotta" />
              <p className="mt-3 text-2xl font-bold text-ink">{stats.soldListings}</p>
              <p className="text-xs text-ink-muted">Items Sold</p>
            </div>
            <div className="card-editorial p-5">
              <Flag className="h-5 w-5 text-marigold-dark" />
              <p className="mt-3 text-2xl font-bold text-ink">{stats.pendingReports}</p>
              <p className="text-xs text-ink-muted">Pending Reports</p>
            </div>
          </div>

          <div className="card-editorial p-6">
            <h2 className="mb-4 font-serif text-xl font-semibold text-ink">
              Listings by Category
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.categoryBreakdown}>
                  <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#77736B' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#77736B' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFEFA',
                      borderColor: '#E3DCCD',
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="count" fill="#D97857" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="space-y-4">
          {reports.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border-strong bg-surface p-8 text-center text-sm text-ink-muted">
              No reported listings.
            </p>
          ) : (
            reports.map((r) => (
              <div key={r.id} className="card-editorial flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={r.status === 'pending' ? 'marigold' : 'sage'}>{r.status}</Badge>
                    <span className="text-xs text-ink-subtle">{timeAgo(r.created_at)}</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-ink">
                    {r.listing?.title || 'Deleted listing'} — <span className="text-terracotta-dark">{r.reason}</span>
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    Reported by {r.reporter?.full_name || 'Student'}: {r.details || 'No additional note.'}
                  </p>
                </div>
                {r.status === 'pending' && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleResolveReport(r.id, 'dismissed', false)}
                      className="btn-secondary py-1.5 px-3 text-xs"
                    >
                      Dismiss
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolveReport(r.id, 'action_taken', true)}
                      className="btn-primary py-1.5 px-3 text-xs"
                    >
                      Remove Listing
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'listings' && (
        <div className="overflow-x-auto rounded-3xl border border-border bg-surface shadow-soft">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-sand/60 text-xs uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {listings.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-3 font-medium text-ink">{l.title}</td>
                  <td className="px-4 py-3 text-ink-muted">{l.category}</td>
                  <td className="px-4 py-3 font-semibold">{formatListingPrice(l)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={l.status === 'active' ? 'sage' : l.status === 'removed' ? 'terracotta' : 'default'}>
                      {l.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {l.status !== 'removed' && (
                      <button
                        type="button"
                        onClick={() => handleRemoveListing(l.id)}
                        className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-terracotta-dark hover:bg-terracotta-light/60"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'users' && (
        <div className="overflow-x-auto rounded-3xl border border-border bg-surface shadow-soft">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-sand/60 text-xs uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-medium text-ink">{u.full_name}</td>
                  <td className="px-4 py-3 text-ink-muted">{u.department} · {u.academic_year}</td>
                  <td className="px-4 py-3">
                    <Badge variant={u.role === 'admin' ? 'plum' : 'default'}>{u.role}</Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-subtle">{formatDate(u.created_at)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={u.is_suspended ? 'terracotta' : 'sage'}>
                      {u.is_suspended ? 'Suspended' : 'Active'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.id !== session?.userId && (
                      <button
                        type="button"
                        onClick={() => handleToggleSuspend(u.id)}
                        className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-ink hover:bg-sand"
                      >
                        <Ban className="h-3.5 w-3.5" />
                        {u.is_suspended ? 'Reinstate' : 'Suspend'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
