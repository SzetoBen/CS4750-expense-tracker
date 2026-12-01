const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatCurrency(value) {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function toDateInput(value) {
  if (!value) return '';
  const str = String(value);
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(str);
  return match ? match[1] : '';
}

export function formatDate(value) {
  const iso = toDateInput(value);
  if (!iso) return '—';
  const [year, month, day] = iso.split('-').map(Number);
  return `${MONTHS[month - 1]} ${day}, ${year}`;
}

export function todayInput() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const CATEGORY_STYLES = {
  groceries: 'bg-emerald-50 text-emerald-800 border-emerald-200/70',
  'food & dining': 'bg-amber-50 text-amber-800 border-amber-200/70',
  shopping: 'bg-indigo-50 text-indigo-800 border-indigo-200/70',
  transportation: 'bg-sky-50 text-sky-800 border-sky-200/70',
  transport: 'bg-sky-50 text-sky-800 border-sky-200/70',
  entertainment: 'bg-rose-50 text-rose-800 border-rose-200/70',
  utilities: 'bg-slate-100 text-slate-700 border-slate-200/80',
  housing: 'bg-stone-100 text-stone-700 border-stone-200/80',
  health: 'bg-teal-50 text-teal-800 border-teal-200/70',
  travel: 'bg-cyan-50 text-cyan-800 border-cyan-200/70',
};

export function getCategoryBadgeStyle(name) {
  if (!name) return 'bg-stone-100 text-stone-700 border-stone-200';
  return CATEGORY_STYLES[name.toLowerCase()] || 'bg-stone-100 text-stone-700 border-stone-200';
}

