import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bike,
  BookOpen,
  Calculator,
  Dumbbell,
  Lamp,
  Laptop,
  Leaf,
  Package,
  PenTool,
  RefreshCw,
  Search,
  ShieldCheck,
  Shirt,
  Sofa,
  Sparkles,
  Users,
} from 'lucide-react';
import { api } from '../services/api';
import { APP_CONFIG } from '../lib/config';
import { Listing, ListingCategory } from '../types';
import { ProductCard } from '../components/marketplace/ProductCard';
import { GridSkeleton } from '../components/common/Skeletons';

const CATEGORY_CARDS: { name: ListingCategory; icon: typeof BookOpen; tone: string }[] = [
  { name: 'Books', icon: BookOpen, tone: 'bg-terracotta-light text-terracotta-dark' },
  { name: 'Electronics', icon: Laptop, tone: 'bg-plum-light text-plum' },
  { name: 'Calculators', icon: Calculator, tone: 'bg-marigold-light text-ink' },
  { name: 'Cycles', icon: Bike, tone: 'bg-sage-light text-sage-dark' },
  { name: 'Hostel Essentials', icon: Lamp, tone: 'bg-sand text-ink' },
  { name: 'Furniture', icon: Sofa, tone: 'bg-terracotta-light/70 text-terracotta-dark' },
  { name: 'Stationery', icon: PenTool, tone: 'bg-sage-light/80 text-sage-dark' },
  { name: 'Clothing', icon: Shirt, tone: 'bg-plum-light/80 text-plum' },
  { name: 'Sports Equipment', icon: Dumbbell, tone: 'bg-marigold-light/80 text-ink' },
  { name: 'Other', icon: Package, tone: 'bg-sand text-ink-muted' },
];

export function LandingPage() {
  const [search, setSearch] = useState('');
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .getListings({ sort: 'newest' })
      .then((data) => setListings(data))
      .finally(() => setLoading(false));
  }, []);

  const trending = [...listings].sort((a, b) => b.views_count - a.views_count).slice(0, 4);
  const recent = listings.slice(0, 4);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    navigate(q ? `/explore?search=${encodeURIComponent(q)}` : '/explore');
  };

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-border/80 bg-ivory">
        <div className="container-page grid grid-cols-1 items-center gap-12 py-12 md:py-16 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-surface px-3.5 py-1 text-xs font-semibold text-plum">
              <Sparkles className="h-3.5 w-3.5 text-terracotta" />
              Exclusive to {APP_CONFIG.collegeName}
            </span>

            <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-ink sm:text-5xl lg:text-[56px]">
              Your campus has everything you need.{' '}
              <span className="italic text-terracotta-dark">Someone just isn't using it.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
              Buy, sell and exchange college essentials with students from your own campus. Save
              money, find great deals and give your unused stuff a second life.
            </p>

            {/* Search Bar */}
            <form
              onSubmit={handleSearch}
              className="mt-7 flex max-w-xl items-center gap-2 rounded-full border border-border-strong bg-surface p-1.5 shadow-card"
            >
              <Search className="ml-3 h-4.5 w-4.5 shrink-0 text-ink-subtle" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search textbooks, cycles, calculators, lamps..."
                className="w-full bg-transparent px-2 py-2 text-sm text-ink placeholder:text-ink-subtle focus:outline-none"
              />
              <button type="submit" className="btn-primary shrink-0 px-5 py-2.5">
                Search
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link to="/explore" className="btn-plum">
                Explore Marketplace <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/sell" className="btn-secondary">
                Start Selling
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-sage-dark" /> Verified campus students
              </span>
              <span className="inline-flex items-center gap-1.5">
                <RefreshCw className="h-4 w-4 text-terracotta" /> Sell, swap, rent or gift
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Leaf className="h-4 w-4 text-sage-dark" /> Zero shipping waste
              </span>
            </div>
          </div>

          {/* Editorial Collage */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-8 overflow-hidden rounded-3xl border border-border bg-surface shadow-card">
                <img
                  src="/images/hero-essentials.jpg"
                  alt="Curated college student essentials on a warm sunlit desk"
                  className="h-[340px] w-full object-cover sm:h-[420px]"
                />
              </div>
              <div className="col-span-4 flex flex-col gap-4">
                <div className="flex-1 overflow-hidden rounded-3xl border border-border bg-surface shadow-soft">
                  <img
                    src="/images/editorial-books.jpg"
                    alt="University textbooks ready for swap"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex-1 overflow-hidden rounded-3xl border border-border bg-surface shadow-soft">
                  <img
                    src="/images/editorial-cycle.jpg"
                    alt="Campus commuter bicycle"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR CATEGORIES */}
      <section className="container-page py-16">
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-terracotta-dark">
              Browse by department & life
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-ink">
              Popular Categories
            </h2>
          </div>
          <Link to="/explore" className="inline-flex items-center gap-1 text-sm font-semibold text-plum hover:underline">
            View all listings <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-5">
          {CATEGORY_CARDS.map(({ name, icon: Icon, tone }) => (
            <Link
              key={name}
              to={`/explore?category=${encodeURIComponent(name)}`}
              className="group card-editorial flex flex-col items-start gap-3 p-4 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-card"
            >
              <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tone} transition-transform group-hover:scale-105`}>
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-sm font-semibold text-ink">{name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* TRENDING LISTINGS */}
      <section className="border-y border-border/70 bg-sand/50 py-16">
        <div className="container-page">
          <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-sage-dark">
                Most viewed this week
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-ink">
                Trending on Campus
              </h2>
            </div>
            <Link to="/explore" className="inline-flex items-center gap-1 text-sm font-semibold text-terracotta-dark hover:underline">
              Explore marketplace <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {loading ? (
            <GridSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {trending.map((item) => (
                <ProductCard key={item.id} listing={item} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SPOTLIGHT: BOOKMATCH & SEMESTER CLEARANCE */}
      <section className="container-page py-16">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Link
            to="/bookmatch"
            className="group relative overflow-hidden rounded-3xl border border-border bg-surface p-8 shadow-soft transition-all hover:shadow-card"
          >
            <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
              <div className="sm:col-span-7">
                <span className="inline-block rounded-full bg-terracotta-light px-3 py-1 text-xs font-semibold text-terracotta-dark">
                  BookMatch
                </span>
                <h3 className="mt-3 font-serif text-2xl font-semibold text-ink">
                  Find exact course textbooks in seconds
                </h3>
                <p className="mt-2 text-sm text-ink-muted">
                  Search by title, author, subject, or edition — and skip full bookstore prices.
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta-dark">
                  Open BookMatch <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
              <div className="sm:col-span-5">
                <img
                  src="/images/editorial-books.jpg"
                  alt="Textbooks collection"
                  className="h-40 w-full rounded-2xl object-cover"
                />
              </div>
            </div>
          </Link>

          <Link
            to="/clearance"
            className="group relative overflow-hidden rounded-3xl border border-border bg-plum p-8 text-ivory shadow-soft transition-all hover:shadow-card"
          >
            <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
              <div className="sm:col-span-7">
                <span className="inline-block rounded-full bg-marigold/20 px-3 py-1 text-xs font-semibold text-marigold">
                  Semester Clearance
                </span>
                <h3 className="mt-3 font-serif text-2xl font-semibold">
                  Moving out? Give your stuff a second life.
                </h3>
                <p className="mt-2 text-sm text-ivory/80">
                  Graduating seniors pricing lamps, chairs, cycles, and essentials fairly for juniors.
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-marigold">
                  Browse clearance <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
              <div className="sm:col-span-5">
                <img
                  src="/images/editorial-desk.jpg"
                  alt="Student dorm desk clearance"
                  className="h-40 w-full rounded-2xl object-cover opacity-95"
                />
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* RECENTLY ADDED */}
      <section className="container-page pb-16">
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-terracotta-dark">
              Freshly listed
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-ink">
              Recently Added
            </h2>
          </div>
          <Link to="/explore?sort=newest" className="inline-flex items-center gap-1 text-sm font-semibold text-plum hover:underline">
            See newest <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {loading ? (
          <GridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recent.map((item) => (
              <ProductCard key={item.id} listing={item} />
            ))}
          </div>
        )}
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="border-y border-border/70 bg-sand/60 py-16">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-plum">
              Simple & student-first
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-ink">
              How {APP_CONFIG.appName} Works
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              No courier fees, no strangers from across the city — just quick campus handoffs.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'List in under a minute',
                desc: 'Snap a few photos, choose sell, exchange, rent, or giveaway, and see a suggested campus resale price.',
              },
              {
                step: '02',
                title: 'Chat with fellow students',
                desc: 'Message verified classmates directly, send exchange offers, or request to borrow exam-week gear.',
              },
              {
                step: '03',
                title: 'Meet on campus & swap',
                desc: 'Hand off at the Library Quad, Hostel Gate, or Central Cafe — and leave a quick review.',
              },
            ].map((item) => (
              <div key={item.step} className="card-editorial p-7">
                <span className="font-serif text-3xl font-semibold text-terracotta/70">
                  {item.step}
                </span>
                <h3 className="mt-3 font-serif text-xl font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY BUY FROM YOUR CAMPUS / SUSTAINABILITY */}
      <section className="container-page py-16">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="card-editorial bg-sage-light/55 p-7">
            <Leaf className="h-6 w-6 text-sage-dark" />
            <h3 className="mt-4 font-serif text-xl font-semibold text-ink">Built for reuse</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Every textbook, desk lamp, and bicycle passed down keeps usable items out of landfill and cuts campus waste.
            </p>
          </div>
          <div className="card-editorial bg-terracotta-light/45 p-7">
            <ShieldCheck className="h-6 w-6 text-terracotta-dark" />
            <h3 className="mt-4 font-serif text-xl font-semibold text-ink">Trusted community</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Scoped to one college using @{APP_CONFIG.allowedEmailDomain} verification badges, student profiles, and ratings.
            </p>
          </div>
          <div className="card-editorial bg-plum-light/60 p-7">
            <Users className="h-6 w-6 text-plum" />
            <h3 className="mt-4 font-serif text-xl font-semibold text-ink">Better for student budgets</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Save up to 60% on course books, electronics, and hostel setups — or borrow what you only need for a week.
            </p>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="container-page pb-8">
        <div className="overflow-hidden rounded-3xl border border-border bg-ink px-6 py-14 text-center text-ivory sm:px-12">
          <h2 className="mx-auto max-w-2xl font-serif text-3xl font-semibold sm:text-4xl">
            Ready to clear your shelf or find your next semester essential?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-ivory/75 sm:text-base">
            Join students across {APP_CONFIG.collegeName} buying, swapping, lending, and giving away everyday items.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link to="/explore" className="btn-primary px-6 py-3">
              Explore Marketplace
            </Link>
            <Link
              to="/signup"
              className="inline-flex items-center justify-center rounded-full border border-ivory/30 px-6 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-ivory/10"
            >
              Create Student Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
