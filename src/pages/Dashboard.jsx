import { useMemo } from 'react';
import { Card } from '../components/ui';
import { useSales } from '../context/SalesContext';
import useInventory from '../hooks/useInventory';
import { getProducts } from '../data/productService';
import { getLowStockCount, getStockStatus } from '../utils/stock';
import '../styles/dashboard.css';

function formatCurrency(amount) {
  return `GH₵ ${Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function Dashboard() {
  const { sales } = useSales();
  const { products: inventoryProducts } = useInventory();
  const products = inventoryProducts.length > 0 ? inventoryProducts : getProducts();

  const summary = useMemo(() => {
    const totalRevenue =
      Math.round(sales.reduce((sum, sale) => sum + Number(sale.total || 0), 0) * 100) / 100;
    const totalSales = sales.length;
    const totalUnitsSold = sales.reduce(
      (sum, sale) =>
        sum + (sale.items || []).reduce((itemSum, item) => itemSum + Number(item.quantity || 0), 0),
      0
    );
    const averageSale = totalSales > 0 ? totalRevenue / totalSales : 0;
    const totalProducts = products.length;
    const inStockCount = products.filter((p) => getStockStatus(p) === 'In stock').length;
    const lowStockCount = getLowStockCount(products);

    return {
      totalRevenue,
      totalSales,
      totalUnitsSold,
      averageSale,
      totalProducts,
      inStockCount,
      lowStockCount,
    };
  }, [sales, products]);

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>

      <section className="dashboard-lowstock" id="lowstock-area">
        <p className="dashboard-placeholder">Low-stock area (Alfred)</p>
      </section>

      <section className="dashboard-cards" id="summary-cards-area" aria-label="Summary metrics">
        <Card title="Total revenue" className="dashboard-stat-card">
          <div className="stat-number dashboard-stat-value--primary">
            {formatCurrency(summary.totalRevenue)}
          </div>
          <p className="dashboard-stat-meta">Across {summary.totalSales} recorded sales</p>
        </Card>

        <Card title="Units sold" className="dashboard-stat-card">
          <div className="stat-number">{summary.totalUnitsSold}</div>
          <p className="dashboard-stat-meta">
            Avg {formatCurrency(summary.averageSale)} per sale
          </p>
        </Card>

        <Card title="Products tracked" className="dashboard-stat-card">
          <div className="stat-number">{summary.totalProducts}</div>
          <p className="dashboard-stat-meta">{summary.inStockCount} currently in stock</p>
        </Card>

        <Card title="Low or out of stock" className="dashboard-stat-card">
          <div
            className={`stat-number ${
              summary.lowStockCount > 0 ? 'dashboard-stat-value--warning' : ''
            }`.trim()}
          >
            {summary.lowStockCount}
          </div>
          <p className="dashboard-stat-meta">
            {summary.lowStockCount > 0 ? 'Items needing restock' : 'All products well stocked'}
          </p>
        </Card>
      </section>

      <section className="dashboard-charts" id="charts-area">
        <p className="dashboard-placeholder">Chart area (Newton)</p>
      </section>
    </div>
  );
}
