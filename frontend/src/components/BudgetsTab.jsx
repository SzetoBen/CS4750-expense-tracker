import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, Wallet, X } from 'lucide-react';
import { budgetsApi, expensesApi } from '../lib/api';
import { formatCurrency, formatDate, toDateInput, todayInput } from '../lib/format';

function BudgetModalForm({ budget, onClose, onSaved }) {
  const isEdit = Boolean(budget);
  const [amount, setAmount] = useState(() => (budget ? String(budget.amount ?? '') : ''));
  const [startDate, setStartDate] = useState(() =>
    budget ? toDateInput(budget.start_date) || todayInput() : todayInput()
  );
  const [endDate, setEndDate] = useState(() =>
    budget ? toDateInput(budget.end_date) || todayInput() : todayInput()
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const trimmed = amount.trim();
    if (!/^\d{1,8}(\.\d{1,2})?$/.test(trimmed) || Number(trimmed) <= 0) {
      setError('Enter a valid positive amount (up to 2 decimal places).');
      return;
    }
    if (startDate > endDate) {
      setError('Start date cannot be after end date.');
      return;
    }

    setSaving(true);
    try {
      const payload = { amount: trimmed, start_date: startDate, end_date: endDate };
      if (isEdit) {
        await budgetsApi.update(budget.budget_id, payload);
      } else {
        await budgetsApi.create(payload);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save budget.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 backdrop-blur-[2px] p-4">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md bg-white border border-border rounded-2xl shadow-xl p-6"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-xl font-medium text-ink">
            {isEdit ? 'Edit budget' : 'New budget'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 text-muted hover:text-ink rounded-lg hover:bg-cream cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="budget-amount" className="block text-xs font-medium text-ink mb-1.5">
              Budget limit (USD)
            </label>
            <input
              id="budget-amount"
              type="number"
              step="0.01"
              min="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="500.00"
              className="w-full px-3 py-2 text-sm bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/20 focus:border-olive tabular-nums"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="budget-start" className="block text-xs font-medium text-ink mb-1.5">
                Start date
              </label>
              <input
                id="budget-start"
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/20 focus:border-olive"
              />
            </div>

            <div>
              <label htmlFor="budget-end" className="block text-xs font-medium text-ink mb-1.5">
                End date
              </label>
              <input
                id="budget-end"
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/20 focus:border-olive"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-ink bg-white border border-border rounded-lg hover:bg-cream transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-xs font-medium bg-olive text-white rounded-lg hover:bg-olive-hover disabled:opacity-60 transition-colors cursor-pointer"
            >
              {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function BudgetsTab() {
  const [budgets, setBudgets] = useState([]);
  const [spentById, setSpentById] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const fetchBudgetsData = useCallback(async () => {
    const list = await budgetsApi.list();
    const summaries = await Promise.all(
      list.map((b) =>
        expensesApi
          .summary({
            start_date: toDateInput(b.start_date),
            end_date: toDateInput(b.end_date),
          })
          .then((s) => [b.budget_id, Number(s.filtered_spending || 0)])
          .catch(() => [b.budget_id, 0])
      )
    );
    return { list, spentMap: Object.fromEntries(summaries) };
  }, []);

  const loadBudgets = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const { list, spentMap } = await fetchBudgetsData();
      setBudgets(list);
      setSpentById(spentMap);
    } catch (err) {
      setError(err.message || 'Failed to load budgets.');
    } finally {
      setLoading(false);
    }
  }, [fetchBudgetsData]);

  useEffect(() => {
    let active = true;
    fetchBudgetsData()
      .then(({ list, spentMap }) => {
        if (!active) return;
        setBudgets(list);
        setSpentById(spentMap);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load budgets.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchBudgetsData]);

  async function handleDelete(budget) {
    if (!window.confirm(`Delete budget of ${formatCurrency(budget.amount)}?`)) return;
    try {
      await budgetsApi.remove(budget.budget_id);
      loadBudgets();
    } catch (err) {
      setError(err.message || 'Failed to delete budget.');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl font-medium text-ink">Budgets</h2>
          <p className="text-xs text-muted mt-0.5">
            Set spending limits for specific date ranges and track your progress.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-olive text-white rounded-lg hover:bg-olive-hover transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          New Budget
        </button>
      </div>

      {error && (
        <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-32 bg-white border border-border rounded-xl animate-pulse" />
          ))}
        </div>
      ) : budgets.length === 0 ? (
        <div className="bg-white border border-border rounded-xl p-10 text-center shadow-2xs">
          <div className="w-10 h-10 rounded-full bg-cream mx-auto flex items-center justify-center text-muted mb-3">
            <Wallet className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-semibold text-ink">No budgets yet</h3>
          <p className="text-xs text-muted mt-1 mb-4">
            Create a budget to monitor your spending over a date window.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="px-4 py-2 text-xs font-medium bg-olive text-white rounded-lg hover:bg-olive-hover transition-colors cursor-pointer"
          >
            + New Budget
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets.map((b) => {
            const limit = Number(b.amount || 0);
            const spent = spentById[b.budget_id] ?? 0;
            const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
            const over = spent > limit;
            const remaining = limit - spent;

            return (
              <div
                key={b.budget_id}
                className="bg-white border border-border rounded-xl p-5 shadow-2xs space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-muted">
                      {formatDate(b.start_date)} — {formatDate(b.end_date)}
                    </div>
                    <div className="font-serif text-2xl font-medium text-ink tabular-nums mt-0.5">
                      {formatCurrency(limit)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(b);
                        setModalOpen(true);
                      }}
                      title="Edit budget"
                      className="p-1.5 rounded-md text-muted hover:text-ink hover:bg-cream-dark/60 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(b)}
                      title="Delete budget"
                      className="p-1.5 rounded-md text-muted hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="w-full h-2 bg-cream-dark rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      over ? 'bg-red-600' : pct >= 85 ? 'bg-amber-500' : 'bg-olive'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted tabular-nums">
                    {formatCurrency(spent)} spent ({pct}%)
                  </span>
                  <span className={`font-medium tabular-nums ${over ? 'text-red-600' : 'text-ink'}`}>
                    {over
                      ? `${formatCurrency(Math.abs(remaining))} over`
                      : `${formatCurrency(remaining)} left`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <BudgetModalForm
          key={editing?.budget_id ?? 'new'}
          budget={editing}
          onClose={() => setModalOpen(false)}
          onSaved={loadBudgets}
        />
      )}
    </div>
  );
}
