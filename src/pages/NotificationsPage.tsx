import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Flag, Heart, MessageCircle, RefreshCw, ShoppingBag } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Notification } from '../types';
import { cn, timeAgo } from '../utils/format';
import { EmptyState } from '../components/common/EmptyState';

export function NotificationsPage() {
  const { session, refreshBadges } = useAuth();
  const [items, setItems] = useState<Notification[]>([]);

  const load = async () => {
    if (!session) return;
    const data = await api.getNotifications(session.userId);
    setItems(data);
    await refreshBadges();
  };

  useEffect(() => {
    void load();
  }, [session]);

  const markRead = async (id: string) => {
    if (!session) return;
    await api.markNotificationRead(session.userId, id);
    await load();
  };

  const markAll = async () => {
    if (!session) return;
    await api.markAllNotificationsRead(session.userId);
    await load();
  };

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'message':
        return <MessageCircle className="h-4 w-4 text-plum" />;
      case 'favourite':
        return <Heart className="h-4 w-4 text-terracotta" />;
      case 'exchange_offer':
      case 'rental_request':
        return <RefreshCw className="h-4 w-4 text-sage-dark" />;
      case 'report':
        return <Flag className="h-4 w-4 text-terracotta-dark" />;
      case 'listing_sold':
        return <ShoppingBag className="h-4 w-4 text-sage-dark" />;
      default:
        return <Bell className="h-4 w-4 text-ink-muted" />;
    }
  };

  return (
    <div className="container-page max-w-3xl py-10">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-terracotta-dark">
            Updates
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">Notifications</h1>
        </div>
        {items.some((n) => !n.is_read) && (
          <button type="button" onClick={markAll} className="btn-secondary">
            <CheckCheck className="h-4 w-4" /> Mark all read
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="All caught up"
          description="You’ll see updates here when students message you, save your listings, or send exchange offers."
        />
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.is_read && void markRead(n.id)}
              className={cn(
                'flex items-start gap-4 rounded-2xl border p-4 transition-colors',
                n.is_read
                  ? 'border-border bg-surface'
                  : 'border-terracotta/40 bg-terracotta-light/25 cursor-pointer'
              )}
            >
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sand">
                {getIcon(n.type)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-ink">{n.title}</p>
                  <span className="shrink-0 text-[11px] text-ink-subtle">{timeAgo(n.created_at)}</span>
                </div>
                <p className="mt-0.5 text-sm text-ink-muted">{n.body}</p>
                {n.link && (
                  <Link
                    to={n.link}
                    className="mt-2 inline-block text-xs font-semibold text-plum hover:underline"
                  >
                    View details →
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
