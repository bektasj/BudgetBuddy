export const EXPENSE_CATEGORIES = [
  { name: 'Wohnen', color: '#695fe5', icon: 'home' },
  { name: 'Lebensmittel', color: '#f4a650', icon: 'coffee' },
  { name: 'Mobilität', color: '#569bef', icon: 'car' },
  { name: 'Freizeit', color: '#e7749f', icon: 'heart' },
  { name: 'Shopping', color: '#aa75e8', icon: 'bag' },
  { name: 'Studium', color: '#36bca0', icon: 'book' },
  { name: 'Sonstiges', color: '#9aa7ba', icon: 'dots' },
];

export const INCOME_CATEGORIES = [
  { name: 'Gehalt', color: '#32ad83', icon: 'briefcase' },
  { name: 'Unterstützung', color: '#32ad83', icon: 'gift' },
  { name: 'Sonstiges', color: '#32ad83', icon: 'dots' },
];

export const allCategories = [...new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES].map(c => c.name))];
export const money = value => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(value);
export const currentMonth = () => dateInputToday().slice(0, 7);
export const monthLabel = month => new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric' }).format(new Date(`${month}-01T12:00:00`));
export const dateLabel = date => new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(`${date}T12:00:00`));
export const dateInputToday = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

export function monthOptions(count = 12) {
  const today = new Date();
  return Array.from({ length: count }, (_, index) => {
    const d = new Date(today.getFullYear(), today.getMonth() - index, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
}

export function demoTransactions() {
  const months = monthOptions(3);
  const make = (month, day, type, category, title, amount) => ({
    id: crypto?.randomUUID?.() ?? `${month}-${day}-${title}`,
    date: `${month}-${String(day).padStart(2, '0')}`,
    type,
    category,
    title,
    amount,
  });
  return [
    make(months[0], 2, 'income', 'Gehalt', 'Werkstudentenjob', 980),
    make(months[0], 4, 'income', 'Unterstützung', 'Unterstützung', 250),
    make(months[0], 3, 'expense', 'Wohnen', 'Miete WG-Zimmer', 520),
    make(months[0], 7, 'expense', 'Lebensmittel', 'Wocheneinkauf', 68.5),
    make(months[0], 10, 'expense', 'Mobilität', 'Deutschlandticket', 58),
    make(months[0], 12, 'expense', 'Freizeit', 'Kinoabend', 24),
    make(months[0], 15, 'expense', 'Studium', 'Fachbuch Webentwicklung', 32.9),
    make(months[0], 19, 'expense', 'Lebensmittel', 'Supermarkt', 44.8),
    make(months[0], 22, 'expense', 'Shopping', 'Sneakers', 79.99),
    make(months[1], 2, 'income', 'Gehalt', 'Werkstudentenjob', 930),
    make(months[1], 4, 'income', 'Unterstützung', 'Unterstützung', 250),
    make(months[1], 3, 'expense', 'Wohnen', 'Miete WG-Zimmer', 520),
    make(months[1], 8, 'expense', 'Lebensmittel', 'Wocheneinkauf', 95),
    make(months[1], 14, 'expense', 'Mobilität', 'ÖPNV', 58),
    make(months[1], 20, 'expense', 'Freizeit', 'Wochenendtrip', 145),
    make(months[2], 2, 'income', 'Gehalt', 'Werkstudentenjob', 880),
    make(months[2], 3, 'expense', 'Wohnen', 'Miete WG-Zimmer', 520),
    make(months[2], 7, 'expense', 'Lebensmittel', 'Einkauf', 112),
    make(months[2], 16, 'expense', 'Studium', 'Semester-Material', 48),
  ];
}

export function categoryDetails(name, type = 'expense') {
  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  return categories.find(c => c.name === name) ?? categories[categories.length - 1];
}
