import { formatCurrency } from '../lib/format';

export default function DeleteConfirmModal({ expense, deleting, onCancel, onConfirm }) {
  if (!expense) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 backdrop-blur-[2px] p-4">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-sm bg-white border border-border rounded-2xl shadow-xl p-6"
      >
        <h2 className="font-serif text-lg font-medium text-ink">Delete expense?</h2>
        <p className="text-xs text-muted mt-1.5 leading-relaxed">
          This will permanently remove{' '}
          <span className="font-medium text-ink">
            {expense.description || expense.merchant || 'this expense'}
          </span>{' '}
          ({formatCurrency(expense.amount)}).
        </p>

        <div className="flex items-center justify-end gap-2.5 mt-5">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="px-4 py-2 text-xs font-medium text-ink bg-white border border-border rounded-lg hover:bg-cream transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="px-4 py-2 text-xs font-medium bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

