import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom/vitest';
import { AuthProvider } from '../context/AuthContext';
import { ProductsProvider } from '../context/ProductsContext';
import { SalesProvider } from '../context/SalesContext';
import { recordSale, getSales } from '../data/productService';
import Dashboard from './Dashboard';

// Mock Recharts ResponsiveContainer so charts render inside jsdom without DOM layout width/height
vi.mock('recharts', async () => {
  const actual = await vi.importActual('recharts');
  return {
    ...actual,
    ResponsiveContainer: ({ children }) => (
      <div data-testid="responsive-container" style={{ width: 800, height: 300 }}>
        {children}
      </div>
    ),
  };
});

function renderDashboard() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <ProductsProvider>
          <SalesProvider>
            <Dashboard />
          </SalesProvider>
        </ProductsProvider>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Dashboard summary cards and charts', () => {
  beforeEach(() => {
    cleanup();
    localStorage.clear();
  });

  it('renders summary cards and all three Recharts sections', () => {
    renderDashboard();

    // Summary cards
    expect(screen.getByText('Total revenue')).toBeInTheDocument();
    expect(screen.getByText('Units sold')).toBeInTheDocument();
    expect(screen.getByText('Products tracked')).toBeInTheDocument();
    expect(screen.getByText('Low or out of stock')).toBeInTheDocument();

    // Charts
    expect(screen.getByRole('heading', { name: 'Sales trend' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Top-selling products' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Stock levels' })).toBeInTheDocument();
    expect(screen.getAllByTestId('responsive-container')).toHaveLength(3);
  });

  it('toggles sales chart between Daily and Monthly views', () => {
    renderDashboard();

    const dailyBtn = screen.getByRole('button', { name: 'Daily' });
    const monthlyBtn = screen.getByRole('button', { name: 'Monthly' });

    expect(dailyBtn).toHaveAttribute('aria-pressed', 'true');
    expect(monthlyBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('Daily revenue totals')).toBeInTheDocument();

    fireEvent.click(monthlyBtn);

    expect(dailyBtn).toHaveAttribute('aria-pressed', 'false');
    expect(monthlyBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Monthly revenue totals')).toBeInTheDocument();
  });

  it('reflects newly recorded sales in Dashboard summary count', () => {
    const baseCount = getSales().length;
    recordSale('Newton Nsiah Arthur', [{ productId: 1, quantity: 2 }]);

    renderDashboard();

    expect(screen.getByText(`Across ${baseCount + 1} recorded sales`)).toBeInTheDocument();
  });
});
