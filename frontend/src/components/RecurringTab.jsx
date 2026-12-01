import { useCallback, useEffect, useState } from 'react';
import { CalendarClock, Pencil, Plus, Trash2, X } from 'lucide-react';
import { recurringApi } from '../lib/api';
import { formatCurrency, formatDate, toDateInput, todayInput } from '../lib/format';

const FREQUENCIES = ['Daily', 'Weekly', 'Biweekly', 'Monthly', 'Quarterly', 'Yearly'];

function RecurringModalForm({ item, onClose, onSaved }) {
  const isEdit = Boolean(item);
  const [amount, setAmount] = useState(() => (item ? String(item.amount ?? '') : ''));
  const [nextDate, setNextDate] = useState(() =>
    item ? toDateInput(item.next_date) || todayInput() : todayInput()
  );
  const [frequency, setFrequency] = useState(() => item?.frequency || 'Monthly');
  const [description, setDescription] = useState(() => item?.description || '');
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
    if (!frequency.trim()) {
      setError('Frequency is required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        amount: trimmed,
        next_date: nextDate,
        frequency: frequency.trim(),
        description: description.trim() || null,
      };
      if (isEdit) {
        await recurringApi.update(item.recur_expense_id, payload);
      } else {
        await recurringApi.create(payload);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save recurring expense.');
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
            {isEdit ? 'Edit recurring expense' : 'New recurring expense'}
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="recur-amount" className="block text-xs font-medium text-ink mb-1.5">
                Amount (USD)
              </label>
              <input
                id="recur-amount"
                type="number"
                step="0.01"
                min="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="15.49"
                className="w-full px-3 py-2 text-sm bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/20 focus:border-olive tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="recur-date" className="block text-xs font-medium text-ink mb-1.5">
                Next date
              </label>
              <input
                id="recur-date"
                type="date"
                required
                value={nextDate}
                onChange={(e) => setNextDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/20 focus:border-olive"
              />
            </div>
          </div>

          <div>
            <label htmlFor="recur-frequency" className="block text-xs font-medium text-ink mb-1.5">
              Frequency
            </label>
            <select
              id="recur-frequency"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/20 focus:border-olive"
            >
              {FREQUENCIES.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="recur-desc" className="block text-xs font-medium text-ink mb-1.5">
              Description
            </label>
            <input
              id="recur-desc"
              type="text"
              maxLength={255}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Spotify subscription"
              className="w-full px-3 py-2 text-sm bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/20 focus:border-olive"
            />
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
              {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Add recurring'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function RecurringTab() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const loadItems = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      setItems(await recurringApi.list());
    } catch (err) {
      setError(err.message || 'Failed to load recurring expenses.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    recurringApi
      .list()
      .then((data) => {
        if (active) setItems(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load recurring expenses.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleDelete(item) {
    if (!window.confirm(`Delete "${item.description || 'this recurring expense'}"?`)) return;
    try {
      await recurringApi.remove(item.recur_expense_id);
      loadItems();
    } catch (err) {
      setError(err.message || 'Failed to delete recurring expense.');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl font-medium text-ink">Recurring Expenses</h2>
          <p className="text-xs text-muted mt-0.5">
            Track subscriptions, rent, and repeating bills.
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
          Add Recurring
        </button>
      </div>

      {error && (
        <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-border rounded-xl p-5 space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 bg-cream rounded-lg animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white border border-border rounded-xl p-10 text-center shadow-2xs">
          <div className="w-10 h-10 rounded-full bg-cream mx-auto flex items-center justify-center text-muted mb-3">
            <CalendarClock className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-semibold text-ink">No recurring expenses</h3>
          <p className="text-xs text-muted mt-1 mb-4">
            Add subscriptions or repeating bills to keep track of upcoming charges.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="px-4 py-2 text-xs font-medium bg-olive text-white rounded-lg hover:bg-olive-hover transition-colors cursor-pointer"
          >
            + Add Recurring
          </button>
        </div>
      ) : (
        <div className="bg-white border border-border rounded-xl shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-[11px] font-semibold tracking-[0.06em] uppercase text-muted">
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Frequency</th>
                  <th className="py-3 px-4">Next Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {items.map((item) => (
                  <tr key={item.recur_expense_id} className="hover:bg-cream/40 transition-colors">
                    <td className="py-3.5 px-4 text-sm font-semibold text-ink tabular-nums whitespace-nowrap">
                      {formatCurrency(item.amount)}
                    </td>
                    <td className="py-3.5 px-4 text-sm font-medium text-ink">
                      {item.description || 'Recurring expense'}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-cream text-ink border border-border">
                        {item.frequency}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-muted whitespace-nowrap">
                      {formatDate(item.next_date)}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(item);
                            setModalOpen(true);
                          }}
                          title="Edit recurring expense"
                          className="p-1.5 rounded-md text-muted hover:text-ink hover:bg-cream-dark/60 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          title="Delete recurring expense"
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
      )}

      {modalOpen && (
        <RecurringModalForm
          key={editing?.recur_expense_id ?? 'new'}
          item={editing}
          onClose={() => setModalOpen(false)}
          onSaved={loadItems}
        />
      )}
    </div>
  );
}
