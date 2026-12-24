import { useMemo, useState } from 'react';
import { Button, Card, Input, Select, Table } from '../components/ui';
import { exportCSV, exportPDF } from '../utils/export';
import { useSales } from '../context/SalesContext';
import { useProducts } from '../context/ProductsContext';
import { getProducts } from '../data/productService';
import { getLowStockItems, getStockStatus } from '../utils/stock';
import '../styles/reports.css';

const SALES = 'Sales Report';
const INVENTORY = 'Inventory Report';

const SALES_COLUMNS = ['Receipt No.', 'Date', 'Staff', 'Items', 'Total'];
const INVENTORY_COLUMNS = ['Product', 'Category', 'Quantity', 'Threshold', 'Price', 'Status'];

// Turns an ISO date into YYYY-MM-DD in local time, the same way Sales history does.
function toDay(iso) {
  const d = new Date(iso);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

function countItems(sale) {
  return sale.items.reduce((sum, item) => sum + item.quantity, 0);
}

function money(amount) {
  return `GH₵ ${Number(amount || 0).toFixed(2)}`;
}

export default function Reports() {
  const { sales } = useSales();
  const { products: contextProducts } = useProducts();
  // The products context can be empty until the Inventory page loads, so fall back to the saved list.
  const products = contextProducts.length > 0 ? contextProducts : getProducts();

  // What the person is choosing now, and what the preview currently shows.
  const [reportType, setReportType] = useState(SALES);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [applied, setApplied] = useState({ type: SALES, from: '', to: '' });

  const dateRangeError =
      fromDate && toDate && fromDate > toDate ? 'The From date is after the To date.' : '';

  const generateReport = () => {
    if (dateRangeError) return;
    setApplied({ type: reportType, from: fromDate, to: toDate });
  };

  const isSales = applied.type === SALES;

  const rows = useMemo(() => {
    if (applied.type === SALES) {
      return sales
          .filter((sale) => {
            const day = toDay(sale.date);
            return (!applied.from || day >= applied.from) && (!applied.to || day <= applied.to);
          })
          .sort((a, b) => new Date(b.date) - new Date(a.date));
    }
    return products;
  }, [applied, sales, products]);

  const totalSales = isSales ? rows.reduce((sum, sale) => sum + Number(sale.total || 0), 0) : 0;
  const itemsSold = isSales ? rows.reduce((sum, sale) => sum + countItems(sale), 0) : 0;
  const lowStockCount = getLowStockItems(products).length;

  const columnNames = isSales ? SALES_COLUMNS : INVENTORY_COLUMNS;

  // One list of plain values per row, used for the preview table and for the exports.
  const tableValues = (item) =>
      isSales
          ? [item.receiptNumber, toDay(item.date), item.staff, countItems(item), money(item.total)]
          : [
            item.name,
            item.category,
            item.quantity,
            item.threshold,
            money(item.price),
            getStockStatus(item),
          ];

  const columns = columnNames.map((label, index) => ({
    key: label,
    label,
    numeric: isSales ? index === 3 || index === 4 : index >= 2 && index <= 4,
    render: (item) => tableValues(item)[index],
  }));

  const baseName = isSales ? 'sales-report' : 'inventory-report';

  const handleCSV = () => {
    const csvRows = rows.map((item) => {
      const values = tableValues(item);
      return Object.fromEntries(columnNames.map((name, i) => [name, values[i]]));
    });
    exportCSV(csvRows, `${baseName}.csv`);
  };

  const handlePDF = () => {
    exportPDF(isSales ? SALES : INVENTORY, columnNames, rows.map(tableValues));
  };

  const hasRows = rows.length > 0;

  return (
      <section className="reports-page">
        <header>
          <h1 className="reports-title">Reports</h1>
          <p className="reports-subtitle">Choose a report, set the dates, then export it.</p>
        </header>

        <Card>
          <div className="reports-filters">
            <Select
                label="Report type"
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                options={[SALES, INVENTORY]}
            />
            <Input
                label="From date"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                hint={reportType === INVENTORY ? 'Dates do not apply to the inventory report' : ''}
            />
            <Input
                label="To date"
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                error={dateRangeError}
            />
            <Button onClick={generateReport}>Generate report</Button>
          </div>
        </Card>

        <section className="reports-cards" aria-label="Report summary">
          <Card title="Total sales">
            <div className="stat-number">{money(totalSales)}</div>
          </Card>
          <Card title="Items sold">
            <div className="stat-number">{itemsSold}</div>
          </Card>
          <Card title="Low-stock items">
            <div className="stat-number">{lowStockCount}</div>
          </Card>
        </section>

        <Card>
          <div className="reports-preview-header">
            <h2 className="reports-preview-title">{isSales ? SALES : INVENTORY} preview</h2>
            <div className="reports-export">
              <Button variant="secondary" onClick={handleCSV} disabled={!hasRows}>
                Export CSV
              </Button>
              <Button variant="secondary" onClick={handlePDF} disabled={!hasRows}>
                Export PDF
              </Button>
            </div>
          </div>

          <Table
              columns={columns}
              rows={rows}
              rowKey="id"
              caption={isSales ? SALES : INVENTORY}
              emptyMessage="No records found for these dates."
          />
        </Card>
      </section>
  );
}