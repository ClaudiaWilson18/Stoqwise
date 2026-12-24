import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Card, Button, Input } from '../components/ui';
import { useSales } from '../context/SalesContext';
import useInventory from '../hooks/useInventory';
import { getProducts } from '../data/productService';
import { getLowStockCount, getStockStatus } from '../utils/stock';
import {
  getSalesByDay,
  getSalesByMonth,
  getTopProducts,
  getStockLevels,
} from '../utils/selectors';
import LowStockAlert from '../components/LowStockAlert';
import '../styles/dashboard.css';

const CHART_COLORS = {
  teal: '#0f766e',
  amber: '#d97706',
  slate: '#475569',
};

const STOCK_LEVEL_COLORS = {
  'In stock': CHART_COLORS.teal,
  'Low stock': CHART_COLORS.amber,
  'Out of stock': CHART_COLORS.slate,
};

// Turns an ISO date into YYYY-MM-DD in local time.
function toDay(iso) {
  const d = new Date(iso);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

function formatCurrency(amount) {  return `GH₵ ${Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function Dashboard() {
  const { sales } = useSales();
  const { products: inventoryProducts } = useInventory();
  const products = inventoryProducts.length > 0 ? inventoryProducts : getProducts();
  const [salesView, setSalesView] = useState('daily');
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const term = query.trim().toLowerCase();
  const productMatches = useMemo(() => {
    if (!term) return [];
    return products
        .filter((p) => p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term))
        .slice(0, 5);
  }, [term, products]);
  const saleMatches = useMemo(() => {
    if (!term) return [];
    return sales
        .filter(
            (s) => s.receiptNumber.toLowerCase().includes(term) || s.staff.toLowerCase().includes(term)
        )
        .slice(0, 5);
  }, [term, sales]);
  const salesTrendData = useMemo(() => {
    return salesView === 'daily' ? getSalesByDay(sales) : getSalesByMonth(sales);
  }, [sales, salesView]);

  const topProductsData = useMemo(() => getTopProducts(sales, 5), [sales]);
  const stockLevelsData = useMemo(() => getStockLevels(products), [products]);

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
    const availableCount = products.filter((p) => Number(p.quantity) > 0).length;
    const today = toDay(new Date().toISOString());
    const todaySalesList = sales.filter((sale) => toDay(sale.date) === today);
    const monthSalesList = sales.filter((sale) => toDay(sale.date).slice(0, 7) === today.slice(0, 7));
    const sumTotals = (list) =>
        Math.round(list.reduce((sum, sale) => sum + Number(sale.total || 0), 0) * 100) / 100;
    const todaySales = sumTotals(todaySalesList);
    const todayCount = todaySalesList.length;
    const monthSales = sumTotals(monthSalesList);
    const monthCount = monthSalesList.length;
    return {
      totalRevenue,
      totalSales,
      totalUnitsSold,
      averageSale,
      totalProducts,
      inStockCount,
      availableCount,
      todaySales,
      todayCount,
      monthSales,
      monthCount,
      lowStockCount,
    };
  }, [sales, products]);

  return (
      <div className="dashboard">
        <h1>Dashboard</h1>

        <div className="dashboard-search">
          <Input
              label="Search products or sales"
              type="search"
              placeholder="Product name, receipt number or staff"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
          />
          {term && (
              <Card className="dashboard-search-results">
                <h2 className="dashboard-search-heading">Products</h2>
                {productMatches.length === 0 ? (
                    <p className="dashboard-search-empty">No products found.</p>
                ) : (
                    <ul className="dashboard-search-list">
                      {productMatches.map((p) => (
                          <li key={p.id}>
                            <span>{p.name}</span>
                            <span>
                      {p.quantity} in stock, {getStockStatus(p)}
                    </span>
                          </li>
                      ))}
                    </ul>
                )}
                <h2 className="dashboard-search-heading">Sales</h2>
                {saleMatches.length === 0 ? (
                    <p className="dashboard-search-empty">No sales found.</p>
                ) : (
                    <ul className="dashboard-search-list">
                      {saleMatches.map((s) => (
                          <li key={s.id}>
                    <span>
                      {s.receiptNumber}, {s.staff}, {formatCurrency(s.total)}
                    </span>
                            <Button
                                variant="secondary"
                                onClick={() => navigate('/receipt', { state: { sale: s } })}
                            >
                              View
                            </Button>
                          </li>
                      ))}
                    </ul>
                )}
              </Card>
          )}
        </div>

        <section className="dashboard-lowstock" id="lowstock-area">          <LowStockAlert products={products} />        </section>

        <section className="dashboard-cards" id="summary-cards-area" aria-label="Summary metrics">
          <Card title="Today's sales"  className="dashboard-stat-card">
            <div className="stat-number dashboard-stat-value--primary">
              {formatCurrency(summary.todaySales)}            </div>
            <p className="dashboard-stat-meta">{summary.todayCount} {summary.todayCount === 1 ? 'sale' : 'sales'} today</p>
          </Card>

          <Card title="Monthly sales" className="dashboard-stat-card">
            <div className="stat-number">{formatCurrency(summary.monthSales)}</div>            <p className="dashboard-stat-meta">
            {summary.monthCount} {summary.monthCount === 1 ? 'sale' : 'sales'} this month            </p>
          </Card>

          <Card title="Products in stock" className="dashboard-stat-card">
            <div className="stat-number">{summary.availableCount}</div>            <p className="dashboard-stat-meta">of {summary.totalProducts} products tracked</p>
          </Card>

          <Card title="Low-stock items" className="dashboard-stat-card">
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

        <section className="dashboard-charts" id="charts-area" aria-label="Sales and stock charts">
          <Card className="dashboard-chart-card dashboard-chart-card--wide">
            <div className="dashboard-chart-header">
              <div>
                <h2 className="dashboard-chart-title">Sales trend</h2>
                <p className="dashboard-chart-subtitle">
                  {salesView === 'daily' ? 'Daily revenue totals' : 'Monthly revenue totals'}
                </p>
              </div>
              <div className="dashboard-toggle-group" role="group" aria-label="Sales chart period">
                <Button
                    variant={salesView === 'daily' ? 'primary' : 'secondary'}
                    onClick={() => setSalesView('daily')}
                    aria-pressed={salesView === 'daily'}
                >
                  Daily
                </Button>
                <Button
                    variant={salesView === 'monthly' ? 'primary' : 'secondary'}
                    onClick={() => setSalesView('monthly')}
                    aria-pressed={salesView === 'monthly'}
                >
                  Monthly
                </Button>
              </div>
            </div>

            {salesTrendData.length === 0 ? (
                <p className="dashboard-chart-empty">No recorded sales to display yet.</p>
            ) : (
                <div className="dashboard-chart-box">
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart
                        data={salesTrendData}
                        margin={{ top: 12, right: 20, left: 16, bottom: 24 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#d9d9d4" />
                      <XAxis
                          dataKey={salesView === 'daily' ? 'date' : 'month'}
                          tick={{ fill: '#4b5563', fontSize: 12 }}
                          label={{
                            value: salesView === 'daily' ? 'Date' : 'Month',
                            position: 'insideBottom',
                            offset: -14,
                            fill: '#4b5563',
                            fontSize: 13,
                          }}
                      />
                      <YAxis
                          tick={{ fill: '#4b5563', fontSize: 12 }}
                          label={{
                            value: 'Revenue (GH₵)',
                            angle: -90,
                            position: 'insideLeft',
                            offset: -4,
                            fill: '#4b5563',
                            fontSize: 13,
                          }}
                      />
                      <Tooltip
                          formatter={(value) => [formatCurrency(value), 'Revenue']}
                          labelFormatter={(label) =>
                              salesView === 'daily' ? `Date: ${label}` : `Month: ${label}`
                          }
                      />
                      <Line
                          type="monotone"
                          dataKey="total"
                          name="Sales"
                          stroke={CHART_COLORS.teal}
                          strokeWidth={2.5}
                          dot={{ fill: CHART_COLORS.teal, r: 4 }}
                          activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
            )}
          </Card>

          <Card className="dashboard-chart-card">
            <div className="dashboard-chart-header">
              <div>
                <h2 className="dashboard-chart-title">Top-selling products</h2>
                <p className="dashboard-chart-subtitle">Highest units sold across recorded sales</p>
              </div>
            </div>

            {topProductsData.length === 0 ? (
                <p className="dashboard-chart-empty">No product sales recorded yet.</p>
            ) : (
                <div className="dashboard-chart-box">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart
                        data={topProductsData}
                        layout="vertical"
                        margin={{ top: 8, right: 16, left: 0, bottom: 24 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#d9d9d4" />
                      <XAxis
                          type="number"
                          allowDecimals={false}
                          tick={{ fill: '#4b5563', fontSize: 12 }}
                          label={{
                            value: 'Units sold',
                            position: 'insideBottom',
                            offset: -14,
                            fill: '#4b5563',
                            fontSize: 13,
                          }}
                      />
                      <YAxis
                          type="category"
                          dataKey="name"
                          width={130}
                          interval={0}
                          tick={{ fill: '#4b5563', fontSize: 12 }}
                      />
                      <Tooltip formatter={(value) => [value, 'Units sold']} />
                      <Bar
                          dataKey="quantity"
                          name="Units sold"
                          fill={CHART_COLORS.slate}
                          radius={[0, 6, 6, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
            )}
          </Card>

          <Card className="dashboard-chart-card">
            <div className="dashboard-chart-header">
              <div>
                <h2 className="dashboard-chart-title">Stock levels</h2>
                <p className="dashboard-chart-subtitle">Products grouped by current stock status</p>
              </div>
            </div>

            <div className="dashboard-chart-box">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                    data={stockLevelsData}
                    margin={{ top: 12, right: 16, left: 12, bottom: 24 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#d9d9d4" />
                  <XAxis
                      dataKey="status"
                      tick={{ fill: '#4b5563', fontSize: 12 }}
                      label={{
                        value: 'Stock status',
                        position: 'insideBottom',
                        offset: -14,
                        fill: '#4b5563',
                        fontSize: 13,
                      }}
                  />
                  <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#4b5563', fontSize: 12 }}
                      label={{
                        value: 'Products',
                        angle: -90,
                        position: 'insideLeft',
                        offset: 0,
                        fill: '#4b5563',
                        fontSize: 13,
                      }}
                  />
                  <Tooltip formatter={(value, _name, item) => [value, item?.payload?.status || 'Products']} />
                  <Bar dataKey="count" name="Products" radius={[6, 6, 0, 0]}>
                    {stockLevelsData.map((entry) => (
                        <Cell
                            key={entry.status}
                            fill={STOCK_LEVEL_COLORS[entry.status] || CHART_COLORS.slate}
                        />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <ul className="dashboard-legend" aria-label="Stock status legend">
              <li>
                <span className="dashboard-legend-swatch dashboard-legend-swatch--teal" aria-hidden="true" />
                <span>In stock</span>
              </li>
              <li>
                <span className="dashboard-legend-swatch dashboard-legend-swatch--amber" aria-hidden="true" />
                <span>Low stock</span>
              </li>
              <li>
                <span className="dashboard-legend-swatch dashboard-legend-swatch--slate" aria-hidden="true" />
                <span>Out of stock</span>
              </li>
            </ul>
          </Card>
        </section>
      </div>
  );
}