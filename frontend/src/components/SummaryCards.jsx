import { formatCurrency } from '../lib/format';

const CURRENT_MONTH_LABEL = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
}).format(new Date());

export default function SummaryCards({ summary, loading }) {
  const totalSpending = summary?.total_spending ?? 0;
  const totalCount = Number(summary?.transaction_count ?? 0);
  const monthlySpending = summary?.monthly_spending ?? 0;
  const filteredSpending = summary?.filtered_spending ?? 0;
  const filteredCount = Number(summary?.filtered_count ?? 0);

  const cards = [
    {
      label: 'TOTAL RECORDED',
      value: formatCurrency(totalSpending),
      sub: `${totalCount} ${totalCount === 1 ? 'transaction' : 'transactions'}`,
    },
    {
      label: 'THIS MONTH',
      value: formatCurrency(monthlySpending),
      sub: CURRENT_MONTH_LABEL,
    },
    {
      label: 'SHOWING',
      value: formatCurrency(filteredSpending),
      sub: `${filteredCount} ${filteredCount === 1 ? 'transaction' : 'transactions'}`,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-white border border-border rounded-xl px-5 py-4 shadow-2xs"
        >
          <div className="text-[11px] font-semibold tracking-[0.08em] uppercase text-muted">
            {card.label}
          </div>
          <div className="font-serif text-2xl sm:text-[28px] font-medium text-ink tabular-nums mt-1">
            {loading ? '—' : card.value}
          </div>
          <div className="text-xs text-muted mt-1">{card.sub}</div>
        </div>
      ))}
    </div>
  );
}
