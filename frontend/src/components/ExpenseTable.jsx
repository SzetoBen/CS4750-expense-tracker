import { Pencil, Trash2, Receipt } from 'lucide-react';
import { formatCurrency, formatDate, getCategoryBadgeStyle } from '../lib/format';

export default function ExpenseTable({
  expenses,
  loading,
  onEdit,
  onDelete,
  onAddClick,
}) {
  if (loading) {
    return (
      <div className="bg-white border border-border rounded-xl p-5 shadow-2xs space-y-3">
        {[1, 2, 3, 4, 5].map((row) => (
          <div key={row} className="h-12 bg-cream rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="bg-white border border-border rounded-xl p-10 text-center shadow-2xs">
        <div className="w-10 h-10 rounded-full bg-cream mx-auto flex items-center justify-center text-muted mb-3">
          <Receipt className="w-5 h-5" />
        </div>
        <h3 className="text-sm font-semibold text-ink">No expenses found</h3>
        <p className="text-xs text-muted mt-1 mb-4">
          Add your first expense or adjust your active filters.
        </p>
        <button
          type="button"
          onClick={onAddClick}
          className="px-4 py-2 text-xs font-medium bg-olive text-white rounded-lg hover:bg-olive-hover transition-colors cursor-pointer"
        >
          + Add Expense
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white border border-border rounded-xl shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border text-[11px] font-semibold tracking-[0.06em] uppercase text-muted">
              <th className="py-3 px-4">Amount</th>
              <th className="py-3 px-4">Description</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {expenses.map((expense) => (
              <tr
                key={expense.expense_id}
                className="hover:bg-cream/40 transition-colors group"
              >
                <td className="py-3.5 px-4 text-sm font-semibold text-ink tabular-nums whitespace-nowrap">
                  {formatCurrency(expense.amount)}
                </td>
                <td className="py-3.5 px-4">
                  <div className="text-sm font-medium text-ink">
                    {expense.description || expense.merchant || 'Untitled expense'}
                  </div>
                  <div className="text-xs text-muted mt-0.5">
                    {expense.merchant} · {expense.payment_method}
                  </div>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getCategoryBadgeStyle(
                      expense.category
                    )}`}
                  >
                    {expense.category}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-xs text-muted whitespace-nowrap">
                  {formatDate(expense.date)}
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(expense)}
                      title="Edit expense"
                      aria-label={`Edit ${expense.description || 'expense'}`}
                      className="p-1.5 rounded-md text-muted hover:text-ink hover:bg-cream-dark/60 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(expense)}
                      title="Delete expense"
                      aria-label={`Delete ${expense.description || 'expense'}`}
                      className="p-1.5 rounded-md text-muted hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

