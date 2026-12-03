import { getStockStatus } from './stock';

// Chart selectors. Each takes the products and sales arrays
// and returns plain data that Recharts can draw.

// Total sales per day, oldest first: [{ date: '2026-11-27', total: 120.5 }]
export function getSalesByDay(sales) {
    const totals = {};
    for (const sale of sales) {
        const day = sale.date.slice(0, 10);
        totals[day] = (totals[day] || 0) + sale.total;
    }
    return Object.keys(totals)
        .sort()
        .map((date) => ({ date, total: Math.round(totals[date] * 100) / 100 }));
}

// Total sales per month, oldest first: [{ month: '2026-11', total: 4310.75 }]
export function getSalesByMonth(sales) {
    const totals = {};
    for (const sale of sales) {
        const month = sale.date.slice(0, 7);
        totals[month] = (totals[month] || 0) + sale.total;
    }
    return Object.keys(totals)
        .sort()
        .map((month) => ({ month, total: Math.round(totals[month] * 100) / 100 }));
}

// Best-selling products by units sold, highest first:
// [{ name: 'Rice 5kg', quantity: 42 }]. Shows the top 5 unless you pass a limit.
export function getTopProducts(sales, limit = 5) {
    const units = {};
    for (const sale of sales) {
        for (const item of sale.items) {
            units[item.name] = (units[item.name] || 0) + item.quantity;
        }
    }
    return Object.keys(units)
        .map((name) => ({ name, quantity: units[name] }))
        .sort((a, b) => b.quantity - a.quantity || a.name.localeCompare(b.name))
        .slice(0, limit);
}

// Number of products in each stock status, always in this order:
// [{ status: 'In stock', count: 140 }, { status: 'Low stock', count: 25 }, ...]
export function getStockLevels(products) {
    const counts = { 'In stock': 0, 'Low stock': 0, 'Out of stock': 0 };
    for (const product of products) {
        counts[getStockStatus(product)] += 1;
    }
    return Object.keys(counts).map((status) => ({ status, count: counts[status] }));
}