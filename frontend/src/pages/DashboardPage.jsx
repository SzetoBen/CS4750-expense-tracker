import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { expensesApi, lookupApi, tagsApi } from '../lib/api';
import SummaryCards from '../components/SummaryCards';
import ExpenseFilters from '../components/ExpenseFilters';
import ExpenseTable from '../components/ExpenseTable';
import CategoryBreakdown from '../components/CategoryBreakdown';
import ExpenseModal from '../components/ExpenseModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import TabPlaceholder from '../components/TabPlaceholder';

const INITIAL_FILTERS = {
  search: '',
  category: '',
  method: '',
  merchant: '',
  tag_id: '',
  start_date: '',
  end_date: '',
};

const TABS = [
  { id: 'expenses', label: 'Expenses' },
  { id: 'budgets', label: 'Budgets' },
  { id: 'recurring', label: 'Recurring' },
  { id: 'tags', label: 'Tags' },
];

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('expenses');

  const [categories, setCategories] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [merchants, setMerchants] = useState([]);
  const [tags, setTags] = useState([]);

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [deletingExpense, setDeletingExpense] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      lookupApi.categories(),
      lookupApi.paymentMethods(),
      lookupApi.merchants(),
      tagsApi.list(),
    ])
      .then(([cats, methods, merch, userTags]) => {
        if (!active) return;
        setCategories(cats);
        setPaymentMethods(methods);
        setMerchants(merch);
        setTags(userTags);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load lookup data');
      });
    return () => {
      active = false;
    };
  }, []);

  const loadExpenses = useCallback(async (currentFilters) => {
    if (
      currentFilters.start_date &&
      currentFilters.end_date &&
      currentFilters.start_date > currentFilters.end_date
    ) {
      setError('Start date cannot be after end date.');
      return;
    }

    setError('');
    setLoadingData(true);
    try {
      const [expenseList, summaryData] = await Promise.all([
        expensesApi.list(currentFilters),
        expensesApi.summary(currentFilters),
      ]);
      setExpenses(expenseList);
      setSummary(summaryData);
    } catch (err) {
      setError(err.message || 'Failed to load expenses');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadExpenses(filters);
    }, 150);
    return () => clearTimeout(timer);
  }, [filters, loadExpenses]);

  function openAddModal() {
    setEditingExpense(null);
    setModalOpen(true);
  }

  function openEditModal(expense) {
    setEditingExpense(expense);
    setModalOpen(true);
  }

  async function handleConfirmDelete() {
    if (!deletingExpense) return;
    setDeleting(true);
    try {
      await expensesApi.remove(deletingExpense.expense_id);
      setDeletingExpense(null);
      loadExpenses(filters);
    } catch (err) {
      setError(err.message || 'Failed to delete expense');
    } finally {
      setDeleting(false);
    }
  }

  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="bg-cream/90 backdrop-blur-xs border-b border-border/80 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <span className="font-serif text-xl font-semibold tracking-tight text-ink">
              Ledger
            </span>

            <nav className="hidden sm:flex items-center gap-1" aria-label="Dashboard sections">
              {TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-white text-ink border border-border shadow-2xs'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline text-xs text-muted">Hi, {firstName}</span>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-olive text-white rounded-lg hover:bg-olive-hover transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Expense
            </button>
            <button
              type="button"
              onClick={logout}
              className="px-3 py-2 text-xs font-medium text-ink bg-white border border-border rounded-lg hover:bg-cream-dark/50 transition-colors cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </div>

        <div className="sm:hidden max-w-6xl mx-auto px-4 pb-2.5 flex items-center gap-1 overflow-x-auto">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-ink border border-border shadow-2xs'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {activeTab === 'expenses' && (
          <>
            <SummaryCards summary={summary} loading={loadingData} />

            <ExpenseFilters
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(INITIAL_FILTERS)}
              categories={categories}
              paymentMethods={paymentMethods}
              merchants={merchants}
              tags={tags}
            />

            {error && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8">
                <ExpenseTable
                  expenses={expenses}
                  loading={loadingData}
                  onEdit={openEditModal}
                  onDelete={setDeletingExpense}
                  onAddClick={openAddModal}
                />
              </div>

              <div className="lg:col-span-4">
                <CategoryBreakdown
                  items={summary?.by_category || []}
                  loading={loadingData}
                />
              </div>
            </div>
          </>
        )}

        {activeTab === 'budgets' && (
          <TabPlaceholder
            title="Budgets"
            description="Create date-range spending budgets and track how your expenses compare against each limit."
          />
        )}

        {activeTab === 'recurring' && (
          <TabPlaceholder
            title="Recurring Expenses"
            description="Keep track of subscriptions, rent, and other recurring bills with their schedule and next due date."
          />
        )}

        {activeTab === 'tags' && (
          <TabPlaceholder
            title="Tags"
            description="Create and manage custom tags like #Essential, #Work, or #Travel to organize your transactions."
          />
        )}
      </main>

      <ExpenseModal
        open={modalOpen}
        expense={editingExpense}
        categories={categories}
        paymentMethods={paymentMethods}
        merchants={merchants}
        tags={tags}
        onMerchantCreated={(created) => {
          setMerchants((prev) => {
            if (prev.some((m) => m.merchant_id === created.merchant_id)) return prev;
            return [...prev, created].sort((a, b) => a.name.localeCompare(b.name));
          });
        }}
        onClose={() => setModalOpen(false)}
        onSaved={() => loadExpenses(filters)}
      />

      <DeleteConfirmModal
        expense={deletingExpense}
        deleting={deleting}
        onCancel={() => setDeletingExpense(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
