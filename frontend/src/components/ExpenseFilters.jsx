import { Search, X } from 'lucide-react';
import FilterCombobox from './FilterCombobox';

export default function ExpenseFilters({
  filters,
  onChange,
  onReset,
  categories,
  paymentMethods,
  merchants,
  tags,
}) {
  const hasActiveFilters = Object.values(filters).some((v) => String(v || '').trim() !== '');

  function update(key, value) {
    onChange({ ...filters, [key]: value });
  }

  return (
    <div className="bg-white border border-border rounded-xl p-4 shadow-2xs space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-4 relative">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => update('search', e.target.value)}
            placeholder="Search descriptions..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/20 focus:border-olive"
          />
        </div>

        <div className="md:col-span-3">
          <FilterCombobox
            label="Filter by category"
            placeholder="All categories"
            value={filters.category}
            options={categories}
            getOptionKey={(c) => c.category_id}
            onChange={(val) => update('category', val)}
          />
        </div>

        <div className="md:col-span-3">
          <FilterCombobox
            label="Filter by payment method"
            placeholder="All payment methods"
            value={filters.method}
            options={paymentMethods}
            getOptionKey={(m) => m.method_id}
            onChange={(val) => update('method', val)}
          />
        </div>

        <div className="md:col-span-2">
          <FilterCombobox
            label="Filter by merchant"
            placeholder="All merchants"
            value={filters.merchant}
            options={merchants}
            getOptionKey={(m) => m.merchant_id}
            onChange={(val) => update('merchant', val)}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs text-muted">Date range:</span>
          <input
            type="date"
            aria-label="Start date"
            value={filters.start_date}
            onChange={(e) => update('start_date', e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/20 focus:border-olive"
          />
          <span className="text-xs text-muted">to</span>
          <input
            type="date"
            aria-label="End date"
            value={filters.end_date}
            onChange={(e) => update('end_date', e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/20 focus:border-olive"
          />

          {tags.length > 0 && (
            <select
              aria-label="Filter by tag"
              value={filters.tag_id}
              onChange={(e) => update('tag_id', e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/20 focus:border-olive"
            >
              <option value="">All tags</option>
              {tags.map((t) => (
                <option key={t.tag_id} value={t.tag_id}>
                  #{t.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-ink transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
