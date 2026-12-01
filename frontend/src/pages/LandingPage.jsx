import { Link } from 'react-router-dom';
import { Receipt, BarChart3, Search } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-cream text-ink flex flex-col">
      <header className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <Link to="/" className="font-serif text-xl font-semibold tracking-tight text-ink">
          Ledger
        </Link>
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="px-4 py-2 text-sm font-medium text-ink hover:text-olive transition-colors"
          >
            Log in
          </Link>
          <Link
            to="/signup"
            className="px-4 py-2 text-sm font-medium bg-olive text-white rounded-lg hover:bg-olive-hover transition-colors"
          >
            Get started
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16">
        <div className="max-w-2xl text-center">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-olive mb-4">
            Personal Finance, Simplified
          </p>
          <h1 className="font-serif text-5xl sm:text-6xl font-medium tracking-tight text-ink leading-[1.08] mb-6">
            Every expense, in one quiet place.
          </h1>
          <p className="text-base sm:text-lg text-muted max-w-lg mx-auto leading-relaxed mb-8">
            Ledger helps you record, organize, and understand your personal spending — without
            noise, without subscriptions.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 mb-14">
            <Link
              to="/signup"
              className="px-6 py-3 text-sm font-medium bg-olive text-white rounded-lg hover:bg-olive-hover transition-colors shadow-xs"
            >
              Create free account
            </Link>
            <Link
              to="/login"
              className="px-6 py-3 text-sm font-medium bg-white text-ink border border-border rounded-lg hover:bg-cream-dark/50 transition-colors"
            >
              Sign in
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-6 max-w-md mx-auto pb-14 border-b border-border/80">
            <div>
              <div className="font-serif text-2xl sm:text-3xl font-medium text-ink">10k+</div>
              <div className="text-xs text-muted mt-1">expenses tracked</div>
            </div>
            <div>
              <div className="font-serif text-2xl sm:text-3xl font-medium text-ink">6+</div>
              <div className="text-xs text-muted mt-1">spending categories</div>
            </div>
            <div>
              <div className="font-serif text-2xl sm:text-3xl font-medium text-ink">Free</div>
              <div className="text-xs text-muted mt-1">always</div>
            </div>
          </div>
        </div>

        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-5 mt-12">
          <div className="bg-white border border-border rounded-xl p-6">
            <div className="w-9 h-9 rounded-lg bg-cream flex items-center justify-center text-olive mb-4">
              <Receipt className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-semibold text-ink mb-1.5">Log every expense</h2>
            <p className="text-xs text-muted leading-relaxed">
              Record amounts, categories, merchants, payment methods, and notes in seconds.
            </p>
          </div>

          <div className="bg-white border border-border rounded-xl p-6">
            <div className="w-9 h-9 rounded-lg bg-cream flex items-center justify-center text-olive mb-4">
              <BarChart3 className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-semibold text-ink mb-1.5">Spot your patterns</h2>
            <p className="text-xs text-muted leading-relaxed">
              Category breakdowns and monthly summaries reveal where your money goes.
            </p>
          </div>

          <div className="bg-white border border-border rounded-xl p-6">
            <div className="w-9 h-9 rounded-lg bg-cream flex items-center justify-center text-olive mb-4">
              <Search className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-semibold text-ink mb-1.5">Filter &amp; find</h2>
            <p className="text-xs text-muted leading-relaxed">
              Search by keyword, date range, category, merchant, payment method, or tag instantly.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

