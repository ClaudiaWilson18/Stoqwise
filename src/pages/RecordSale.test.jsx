import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import '@testing-library/jest-dom/vitest';
import { AuthProvider } from '../context/AuthContext';
import { ProductsProvider } from '../context/ProductsContext';
import { SalesProvider } from '../context/SalesContext';
import { getProducts } from '../data/productService';
import RecordSale from './RecordSale';
import Receipt from './Receipt';

function renderSalesFlow(initialRoute = '/sales/new') {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <AuthProvider>
        <ProductsProvider>
          <SalesProvider>
            <Routes>
              <Route path="/sales/new" element={<RecordSale />} />
              <Route path="/receipt" element={<Receipt />} />
              <Route path="/sales" element={<h1>Sales History Screen</h1>} />
            </Routes>
          </SalesProvider>
        </ProductsProvider>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('RecordSale and Receipt flow', () => {
  beforeEach(() => {
    cleanup();
    localStorage.clear();
    localStorage.setItem(
      'stoqwise_user',
      JSON.stringify({ id: 2, name: 'Sales Staff', username: 'staff', role: 'Sales Staff' })
    );
  });

  it('hides out-of-stock products and blocks sale when quantity exceeds stock', () => {
    renderSalesFlow('/sales/new');

    // Out-of-stock product (Spaghetti 500g, qty 0) must be hidden
    expect(screen.queryByText('Spaghetti 500g')).not.toBeInTheDocument();

    // Search for Oats 500g (3 in stock) and add it
    const searchInput = screen.getByLabelText('Search products');
    fireEvent.change(searchInput, { target: { value: 'Oats 500g' } });

    const addBtn = screen.getByRole('button', { name: /Add Oats 500g to sale/i });
    fireEvent.click(addBtn);

    // Increase quantity above 3 to trigger error and disable Complete sale
    const qtyInput = screen.getByLabelText('Quantity for Oats 500g');
    fireEvent.change(qtyInput, { target: { value: '4' } });

    expect(screen.getAllByText(/Only 3 of "Oats 500g" available in stock/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /Complete sale/i })).toBeDisabled();
  });

  it('completes a sale, deducts stock, opens the real Receipt, and supports action buttons', () => {
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});
    const initialStock = getProducts().find((p) => p.id === 1).quantity;

    renderSalesFlow('/sales/new');

    // Add Rice 5kg (id: 1) and set quantity to 2
    fireEvent.change(screen.getByLabelText('Search products'), { target: { value: 'Rice 5kg' } });
    fireEvent.click(screen.getByRole('button', { name: /Add Rice 5kg to sale/i }));
    fireEvent.change(screen.getByLabelText('Quantity for Rice 5kg'), { target: { value: '2' } });

    // Complete sale
    const completeBtn = screen.getByRole('button', { name: /Complete sale/i });
    expect(completeBtn).toBeEnabled();
    fireEvent.click(completeBtn);

    // Stock dropped by 2 in localStorage
    expect(getProducts().find((p) => p.id === 1).quantity).toBe(initialStock - 2);

    // Receipt renders green success banner and real sale details
    expect(screen.getByText('Sale recorded. Stock updated.')).toBeInTheDocument();
    expect(screen.getByText(/RCP-\d{4}/)).toBeInTheDocument();
    expect(screen.getByText('Sales Staff')).toBeInTheDocument();
    expect(screen.getByText('Rice 5kg')).toBeInTheDocument();
    expect(screen.getAllByText('GH₵ 170.00').length).toBeGreaterThan(0);

    // Print receipt calls window.print
    fireEvent.click(screen.getByRole('button', { name: /Print receipt/i }));
    expect(printSpy).toHaveBeenCalledTimes(1);

    // New sale navigates back to /sales/new
    fireEvent.click(screen.getByRole('button', { name: /New sale/i }));
    expect(screen.getByRole('heading', { name: 'Record Sale' })).toBeInTheDocument();

    printSpy.mockRestore();
  });

  it('navigates to sales history from Receipt View history button', () => {
    renderSalesFlow('/receipt');
    fireEvent.click(screen.getByRole('button', { name: /View history/i }));
    expect(screen.getByRole('heading', { name: 'Sales History Screen' })).toBeInTheDocument();
  });
});
