import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  Heart,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  Plus,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { APP_CONFIG } from '../../lib/config';
import { useAuth } from '../../context/AuthContext';
import { DEMO_USERS } from '../../services/demoData';
import { Avatar } from '../common/Avatar';
import { cn } from '../../utils/format';

export function Navbar() {
  const {
    session,
    isDemoMode,
    unreadNotifications,
    unreadMessages,
    logout,
    quickSwitchDemoUser,
  } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'text-sm font-medium transition-colors',
      isActive ? 'text-terracotta-dark' : 'text-ink-muted hover:text-ink'
    );

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-ivory/90 backdrop-blur-md">
      {isDemoMode && (
        <div className="border-b border-border/60 bg-plum px-4 py-1.5 text-center text-xs text-ivory/95">
          <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            <span className="inline-flex items-center gap-1 font-semibold text-marigold">
              <Sparkles className="h-3.5 w-3.5" /> Demo Mode
            </span>
            <span>Running locally with sample data for {APP_CONFIG.collegeName}.</span>
            <span className="hidden sm:inline text-ivory/60">•</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="text-ivory/80">Switch user:</span>
              <button
                type="button"
                onClick={() => quickSwitchDemoUser(DEMO_USERS[0].id)}
                className="underline decoration-ivory/50 hover:text-marigold"
              >
                Student
              </button>
              <span className="text-ivory/40">/</span>
              <button
                type="button"
                onClick={() => quickSwitchDemoUser(DEMO_USERS[5].id)}
                className="underline decoration-ivory/50 hover:text-marigold"
              >
                Admin
              </button>
            </span>
          </span>
        </div>
      )}

      <div className="container-page flex h-16 items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-terracotta text-white shadow-sm">
            <BookOpen className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="block font-serif text-xl font-bold tracking-tight text-ink">
              {APP_CONFIG.appName}
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-widest text-ink-muted sm:block">
              {APP_CONFIG.collegeName}
            </span>
          </div>
        </Link>

        {/* Center Nav (Desktop) */}
        <nav className="hidden items-center gap-6 lg:flex">
          <NavLink to="/explore" className={navLinkClass}>
            Explore
          </NavLink>
          <NavLink to="/bookmatch" className={navLinkClass}>
            BookMatch
          </NavLink>
          <NavLink to="/clearance" className={navLinkClass}>
            Clearance
          </NavLink>
          <a
            href="/#how-it-works"
            className="text-sm font-medium text-ink-muted transition-colors hover:text-ink"
          >
            How It Works
          </a>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {session ? (
            <>
              <Link
                to="/favourites"
                className="relative hidden rounded-full p-2 text-ink-muted transition-colors hover:bg-sand hover:text-ink sm:flex"
                aria-label="Favourites"
                title="Saved items"
              >
                <Heart className="h-[19px] w-[19px]" />
              </Link>
              <Link
                to="/messages"
                className="relative rounded-full p-2 text-ink-muted transition-colors hover:bg-sand hover:text-ink"
                aria-label="Messages"
                title="Messages"
              >
                <MessageCircle className="h-[19px] w-[19px]" />
                {unreadMessages > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-bold text-white">
                    {unreadMessages}
                  </span>
                )}
              </Link>
              <Link
                to="/notifications"
                className="relative rounded-full p-2 text-ink-muted transition-colors hover:bg-sand hover:text-ink"
                aria-label="Notifications"
                title="Notifications"
              >
                <Bell className="h-[19px] w-[19px]" />
                {unreadNotifications > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-bold text-white">
                    {unreadNotifications}
                  </span>
                )}
              </Link>

              <Link to="/sell" className="btn-primary hidden sm:inline-flex">
                <Plus className="h-4 w-4" /> Sell an Item
              </Link>

              {/* Profile dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-2 rounded-full border border-border bg-surface p-1 pr-2.5 transition-colors hover:bg-sand"
                  aria-label="Open account menu"
                >
                  <Avatar
                    src={session.profile.avatar_url}
                    name={session.profile.full_name}
                    size="sm"
                  />
                  <span className="hidden max-w-[90px] truncate text-xs font-semibold text-ink md:block">
                    {session.profile.full_name.split(' ')[0]}
                  </span>
                </button>

                {menuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setMenuOpen(false)}
                    />
                    <div className="absolute right-0 z-20 mt-2 w-56 rounded-2xl border border-border bg-surface p-2 shadow-elevated">
                      <div className="border-b border-border px-3 py-2.5">
                        <p className="truncate text-sm font-semibold text-ink">
                          {session.profile.full_name}
                        </p>
                        <p className="truncate text-xs text-ink-muted">
                          {session.profile.department} · {session.profile.academic_year}
                        </p>
                      </div>
                      <div className="mt-1 space-y-0.5">
                        <Link
                          to="/profile"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink hover:bg-sand"
                        >
                          <User className="h-4 w-4 text-ink-muted" /> My Profile
                        </Link>
                        <Link
                          to="/my-listings"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink hover:bg-sand"
                        >
                          <Package className="h-4 w-4 text-ink-muted" /> My Listings & Offers
                        </Link>
                        <Link
                          to="/favourites"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink hover:bg-sand"
                        >
                          <Heart className="h-4 w-4 text-ink-muted" /> Saved Items
                        </Link>
                        {session.profile.role === 'admin' && (
                          <Link
                            to="/admin"
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-plum hover:bg-plum-light"
                          >
                            <ShieldCheck className="h-4 w-4" /> Admin Panel
                          </Link>
                        )}
                      </div>
                      <div className="mt-1 border-t border-border pt-1">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-terracotta-dark hover:bg-terracotta-light/60"
                        >
                          <LogOut className="h-4 w-4" /> Log out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn-ghost">
                Log in
              </Link>
              <Link to="/signup" className="btn-secondary">
                Sign up
              </Link>
              <Link to="/sell" className="btn-primary">
                <Plus className="h-4 w-4" /> Sell an Item
              </Link>
            </div>
          )}

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="rounded-full p-2 text-ink hover:bg-sand lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-border bg-surface px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1">
            <Link to="/explore" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-sand">
              Explore Marketplace
            </Link>
            <Link to="/bookmatch" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-sand">
              BookMatch Textbooks
            </Link>
            <Link to="/clearance" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-sand">
              Semester Clearance
            </Link>
            <Link to="/favourites" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-sand">
              Saved Items
            </Link>
            <Link to="/sell" onClick={() => setMobileOpen(false)} className="mt-2 btn-primary w-full">
              <Plus className="h-4 w-4" /> Sell an Item
            </Link>
            {!session && (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary">
                  Log in
                </Link>
                <Link to="/signup" onClick={() => setMobileOpen(false)} className="btn-plum">
                  Sign up
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
