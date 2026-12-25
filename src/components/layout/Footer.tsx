import { Link } from 'react-router-dom';
import { BookOpen, Leaf, ShieldCheck } from 'lucide-react';
import { APP_CONFIG } from '../../lib/config';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-border bg-sand/70">
      <div className="container-page py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-terracotta text-white">
                <BookOpen className="h-4 w-4" />
              </div>
              <span className="font-serif text-lg font-bold text-ink">{APP_CONFIG.appName}</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              {APP_CONFIG.tagline} Built exclusively for students of {APP_CONFIG.collegeName}.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 border border-border">
                <ShieldCheck className="h-3.5 w-3.5 text-sage-dark" /> Campus Verified
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 border border-border">
                <Leaf className="h-3.5 w-3.5 text-sage-dark" /> Reuse First
              </span>
            </div>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink">Marketplace</h4>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li><Link to="/explore" className="hover:text-ink">Explore all items</Link></li>
              <li><Link to="/bookmatch" className="hover:text-ink">BookMatch textbooks</Link></li>
              <li><Link to="/clearance" className="hover:text-ink">Semester clearance</Link></li>
              <li><Link to="/explore?type=free" className="hover:text-ink">Free giveaways</Link></li>
              <li><Link to="/explore?type=rental" className="hover:text-ink">Borrow & rent</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink">Student Tools</h4>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li><Link to="/sell" className="hover:text-ink">List an item</Link></li>
              <li><Link to="/my-listings" className="hover:text-ink">My listings & offers</Link></li>
              <li><Link to="/favourites" className="hover:text-ink">Saved favourites</Link></li>
              <li><Link to="/messages" className="hover:text-ink">Campus messages</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink">Community</h4>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li><a href="/#how-it-works" className="hover:text-ink">How it works</a></li>
              <li><Link to="/login" className="hover:text-ink">Student sign in</Link></li>
              <li><Link to="/signup" className="hover:text-ink">Create account</Link></li>
              <li className="text-xs text-ink-subtle pt-1">
                Domain: @{APP_CONFIG.allowedEmailDomain}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-border pt-6 text-xs text-ink-muted sm:flex-row">
          <p>© {new Date().getFullYear()} {APP_CONFIG.appName} — {APP_CONFIG.collegeName}.</p>
          <p>Trade safely in well-lit campus spots like the Central Cafe or Library Quad.</p>
        </div>
      </div>
    </footer>
  );
}
