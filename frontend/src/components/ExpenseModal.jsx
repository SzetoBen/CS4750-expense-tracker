import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { expensesApi, lookupApi } from '../lib/api';
import { toDateInput, todayInput } from '../lib/format';
import MerchantCombobox from './MerchantCombobox';

function ExpenseModalForm({
  expense,
  categories,
  paymentMethods,
  merchants,
  tags,
  onMerchantCreated,
  onClose,
  onSaved,
}) {
  const isEdit = Boolean(expense);
  const [amount, setAmount] = useState(() => (expense ? String(expense.amount ?? '') : ''));
  const [date, setDate] = useState(() =>
    expense ? toDateInput(expense.date) || todayInput() : todayInput()
  );
  const [description, setDescription] = useState(() => expense?.description || '');
  const [categoryId, setCategoryId] = useState(() =>
    expense
      ? String(expense.category_id ?? '')
      : categories[0]
        ? String(categories[0].category_id)
        : ''
  );
  const [methodId, setMethodId] = useState(() =>
    expense
      ? String(expense.method_id ?? '')
      : paymentMethods[0]
        ? String(paymentMethods[0].method_id)
        : ''
  );
  const [merchantName, setMerchantName] = useState(() => expense?.merchant || '');
  const [selectedTagIds, setSelectedTagIds] = useState([]);
  const [initialTagIds, setInitialTagIds] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!expense) return;
    let active = true;
    expensesApi
      .listTags(expense.expense_id)
      .then((assigned) => {
        if (!active) return;
        const ids = assigned.map((t) => t.tag_id);
        setSelectedTagIds(ids);
        setInitialTagIds(ids);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [expense]);

  function toggleTag(tagId) {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const trimmedAmount = amount.trim();
    if (!/^\d{1,8}(\.\d{1,2})?$/.test(trimmedAmount) || Number(trimmedAmount) <= 0) {
      setError('Enter a valid positive amount (up to 2 decimal places).');
      return;
    }

    const trimmedMerchant = merchantName.trim();
    if (!trimmedMerchant || trimmedMerchant.length > 100) {
      setError('Enter a merchant name (1-100 characters).');
      return;
    }

    setSaving(true);
    try {
      const existingMerchant = merchants.find(
        (m) => m.name.toLowerCase() === trimmedMerchant.toLowerCase()
      );
      let resolvedMerchantId = existingMerchant?.merchant_id;
      if (!resolvedMerchantId) {
        const createdMerchant = await lookupApi.createMerchant(trimmedMerchant);
        resolvedMerchantId = createdMerchant.merchant_id;
        onMerchantCreated?.(createdMerchant);
      }

      const payload = {
        amount: trimmedAmount,
        date,
        description: description.trim() || null,
        category_id: Number(categoryId),
        method_id: Number(methodId),
        merchant_id: Number(resolvedMerchantId),
      };

      let expenseId = expense?.expense_id;
      if (isEdit) {
        await expensesApi.update(expenseId, payload);
      } else {
        const created = await expensesApi.create(payload);
        expenseId = created.expense_id;
      }

      const toAdd = selectedTagIds.filter((id) => !initialTagIds.includes(id));
      const toRemove = initialTagIds.filter((id) => !selectedTagIds.includes(id));
      await Promise.all([
        ...toAdd.map((tagId) => expensesApi.addTag(expenseId, tagId)),
        ...toRemove.map((tagId) => expensesApi.removeTag(expenseId, tagId)),
      ]);

      onSaved();
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save expense.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 backdrop-blur-[2px] p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-modal-title"
        className="w-full max-w-md bg-white border border-border rounded-2xl shadow-xl p-6"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 id="expense-modal-title" className="font-serif text-xl font-medium text-ink">
            {isEdit ? 'Edit expense' : 'New expense'}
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
              <label htmlFor="exp-amount" className="block text-xs font-medium text-ink mb-1.5">
                Amount (USD)
              </label>
              <input
                id="exp-amount"
                type="number"
                step="0.01"
                min="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full px-3 py-2 text-sm bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/20 focus:border-olive tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="exp-date" className="block text-xs font-medium text-ink mb-1.5">
                Date
              </label>
              <input
                id="exp-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/20 focus:border-olive"
              />
            </div>
          </div>

          <div>
            <label htmlFor="exp-description" className="block text-xs font-medium text-ink mb-1.5">
              Description
            </label>
            <input
              id="exp-description"
              type="text"
              maxLength={255}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Lunch at the bistro"
              className="w-full px-3 py-2 text-sm bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/20 focus:border-olive"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="exp-category" className="block text-xs font-medium text-ink mb-1.5">
                Category
              </label>
              <select
                id="exp-category"
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/20 focus:border-olive"
              >
                {categories.map((c) => (
                  <option key={c.category_id} value={c.category_id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="exp-method" className="block text-xs font-medium text-ink mb-1.5">
                Payment method
              </label>
              <select
                id="exp-method"
                required
                value={methodId}
                onChange={(e) => setMethodId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/20 focus:border-olive"
              >
                {paymentMethods.map((m) => (
                  <option key={m.method_id} value={m.method_id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="exp-merchant" className="block text-xs font-medium text-ink mb-1.5">
              Merchant
            </label>
            <MerchantCombobox
              id="exp-merchant"
              value={merchantName}
              merchants={merchants}
              onChange={setMerchantName}
            />
          </div>

          {tags.length > 0 && (
            <div>
              <span className="block text-xs font-medium text-ink mb-1.5">Tags</span>
              <div className="flex flex-wrap gap-1.5">
                {tags.map((t) => {
                  const active = selectedTagIds.includes(t.tag_id);
                  return (
                    <button
                      key={t.tag_id}
                      type="button"
                      onClick={() => toggleTag(t.tag_id)}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-olive text-white border-olive'
                          : 'bg-cream/60 text-muted border-border hover:text-ink'
                      }`}
                    >
                      #{t.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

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
              {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Add expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ExpenseModal({ open, expense, ...props }) {
  if (!open) return null;
  return <ExpenseModalForm key={expense?.expense_id ?? 'new'} expense={expense} {...props} />;
}
