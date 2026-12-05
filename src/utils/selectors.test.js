import { describe, it, expect } from 'vitest';
import {
    getSalesByDay,
    getSalesByMonth,
    getTopProducts,
    getStockLevels,
} from './selectors';

const sales = [
    { date: '2026-11-26T09:00:00.000Z', total: 100, items: [{ name: 'Rice 5kg', quantity: 2 }] },
    { date: '2026-11-26T15:00:00.000Z', total: 50.5, items: [{ name: 'Rice 5kg', quantity: 1 }, { name: 'Sugar 1kg', quantity: 3 }] },
    { date: '2026-10-02T10:00:00.000Z', total: 20, items: [{ name: 'Sugar 1kg', quantity: 1 }] },
];

describe('selectors', () => {
    it('groups sales by day, oldest first', () => {
        expect(getSalesByDay(sales)).toEqual([
            { date: '2026-10-02', total: 20 },
            { date: '2026-11-26', total: 150.5 },
        ]);
    });

    it('groups sales by month', () => {
        expect(getSalesByMonth(sales)).toEqual([
            { month: '2026-10', total: 20 },
            { month: '2026-11', total: 150.5 },
        ]);
    });

    it('ranks top products by units sold', () => {
        expect(getTopProducts(sales, 2)).toEqual([
            { name: 'Sugar 1kg', quantity: 4 },
            { name: 'Rice 5kg', quantity: 3 },
        ]);
    });

    it('counts stock statuses', () => {
        const products = [
            { quantity: 40, threshold: 10 },
            { quantity: 3, threshold: 10 },
            { quantity: 0, threshold: 10 },
        ];
        expect(getStockLevels(products)).toEqual([
            { status: 'In stock', count: 1 },
            { status: 'Low stock', count: 1 },
            { status: 'Out of stock', count: 1 },
        ]);
    });

    it('handles empty arrays', () => {
        expect(getSalesByDay([])).toEqual([]);
        expect(getSalesByMonth([])).toEqual([]);
        expect(getTopProducts([])).toEqual([]);
        expect(getStockLevels([]).every((s) => s.count === 0)).toBe(true);
    });
});