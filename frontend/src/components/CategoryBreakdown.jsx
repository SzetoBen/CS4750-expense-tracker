import { formatCurrency } from '../lib/format';

export default function CategoryBreakdown({ items = [], loading }) {
  const maxTotal = items.reduce((max, item) => Math.max(max, Number(item.total || 0)), 0);

  return (
    <div className="bg-white border border-border rounded-xl p-5 shadow-2xs">
      <h2 className="text-[11px] font-semibold tracking-[0.08em] uppercase text-muted mb-4">
        By Category
      </h2>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-7 bg-cream rounded animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="text-xs text-muted py-4">No category spending for this selection.</p>
      ) : (
        <div className="space-y-3.5">
          {items.map((cat) => {
            const amount = Number(cat.total || 0);
            const pct = maxTotal > 0 ? Math.max(4, Math.round((amount / maxTotal) * 100)) : 0;
            return (
              <div key={cat.category_id}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-ink truncate pr-2">{cat.name}</span>
                  <span className="font-medium text-ink tabular-nums">
                    {formatCurrency(amount)}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-cream-dark rounded-full overflow-hidden">
                  <div
                    className="h-full bg-olive rounded-full transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

