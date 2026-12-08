import { useState } from 'react';
import { exportCSV, exportPDF } from '../utils/export';
import { useSales } from '../context/SalesContext';
import { useProducts } from '../context/ProductsContext';

export default function Reports() {
  const { sales } = useSales();
  const { products } = useProducts();

  const [reportType, setReportType] = useState('Sales Report');
  const [fromDate, setFromDate] = useState('2026-10-01');
  const [toDate, setToDate] = useState('2026-12-31');
  const [report, setReport] = useState(sales);

  const generateReport = () => {
    if (reportType === 'Sales Report') {
      const filtered = sales.filter((sale) => {
        const saleDate = sale.date.slice(0, 10);
        return saleDate >= fromDate && saleDate <= toDate;
      });
      setReport(filtered);
    } else {
      setReport(products);
    }
  };

  const totalSales =
    reportType === 'Sales Report'
      ? report.reduce((sum, sale) => sum + sale.total, 0)
      : 0;

  const itemsSold =
    reportType === 'Sales Report'
      ? report.reduce(
          (sum, sale) =>
            sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
          0
        )
      : 0;

  const lowStockItems = products.filter(
    (product) => product.quantity > 0 && product.quantity <= product.threshold
  );

  const outOfStockItems = products.filter(
    (product) => product.quantity === 0
  );

  const cardStyle = {
    background: '#ffffff',
    padding: '20px',
    borderRadius: '10px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    flex: '1',
    minWidth: '150px',
  };

  const salesColumns = ['Receipt No.', 'Date', 'Staff', 'Items', 'Total'];
  const inventoryColumns = ['Product', 'Category', 'Quantity', 'Threshold', 'Price'];

  const exportReport = () => {
    if (reportType === 'Sales Report') {
      const rows = report.map((sale) => ({
        receiptNumber: sale.receiptNumber,
        date: sale.date.slice(0, 10),
        staff: sale.staff,
        items: sale.items.reduce((sum, item) => sum + item.quantity, 0),
        total: sale.total,
      }));

      exportCSV(rows, 'sales-report.csv');

      exportPDF(
        'Sales Report',
        salesColumns,
        report.map((sale) => [
          sale.receiptNumber,
          sale.date.slice(0, 10),
          sale.staff,
          sale.items.reduce((sum, item) => sum + item.quantity, 0),
          `GH₵ ${sale.total.toFixed(2)}`,
        ])
      );
    } else {
      const rows = report.map((product) => ({
        name: product.name,
        category: product.category,
        quantity: product.quantity,
        threshold: product.threshold,
        price: product.price,
      }));

      exportCSV(rows, 'inventory-report.csv');

      exportPDF(
        'Inventory Report',
        inventoryColumns,
        report.map((product) => [
          product.name,
          product.category,
          product.quantity,
          product.threshold,
          `GH₵ ${product.price}`,
        ])
      );
    }
  };

  const columns =
    reportType === 'Sales Report' ? salesColumns : inventoryColumns;

  return (
    <div style={{ padding: '25px', background: '#f8fafc', minHeight: '100vh' }}>
      <h1>Reports</h1>
      <p>View and generate your business reports.</p>

      <div style={{ background: '#fff', padding: '20px', borderRadius: '10px', marginBottom: '25px' }}>
        <h3>Generate Report</h3>

        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'end' }}>
          <div>
            <label>Report Type</label><br />
            <select
              value={reportType}
              onChange={(e) => {
                setReportType(e.target.value);
                setReport(e.target.value === 'Sales Report' ? sales : products);
              }}
            >
              <option>Sales Report</option>
              <option>Inventory Report</option>
            </select>
          </div>

          <div>
            <label>From</label><br />
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          <div>
            <label>To</label><br />
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>

          <button onClick={generateReport}>Generate Report</button>
        </div>
      </div>

      <h3>Report Summary</h3>

      <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', marginBottom: '25px' }}>
        <div style={cardStyle}>
          <p>Total Sales</p>
          <h2>GH₵ {totalSales.toFixed(2)}</h2>
        </div>

        <div style={cardStyle}>
          <p>Items Sold</p>
          <h2>{itemsSold}</h2>
        </div>

        <div style={cardStyle}>
          <p>Low-Stock Items</p>
          <h2>{lowStockItems.length}</h2>
        </div>

        <div style={cardStyle}>
          <p>Out of Stock Items</p>
          <h2>{outOfStockItems.length}</h2>
        </div>
      </div>

      <div style={{ background: '#fff', padding: '20px', borderRadius: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <h3>Report Details</h3>

          <button onClick={exportReport}>
            Export CSV and PDF
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '15px' }}>
            <thead>
              <tr>
                {columns.map((heading) => (
                  <th
                    key={heading}
                    style={{ padding: '12px', borderBottom: '1px solid #ddd', textAlign: 'left' }}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {report.map((item) => (
                <tr
                  key={
                    reportType === 'Sales Report'
                      ? item.id
                      : item.id
                  }
                >
                  {reportType === 'Sales Report' ? (
                    <>
                      <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{item.receiptNumber}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{item.date.slice(0, 10)}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{item.staff}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{item.items.reduce((sum, saleItem) => sum + saleItem.quantity, 0)}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>GH₵ {item.total.toFixed(2)}</td>
                    </>
                  ) : (
                    <>
                      <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{item.name}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{item.category}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{item.quantity}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{item.threshold}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>GH₵ {item.price}</td>
                    </>
                  )}
                </tr>
              ))}

              {report.length === 0 && (
                <tr>
                  <td colSpan={columns.length} style={{ padding: '20px', textAlign: 'center' }}>
                    No records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}