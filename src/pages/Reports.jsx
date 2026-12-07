import { useState } from 'react';
import { exportCSV, exportPDF } from '../utils/export';

const salesData = [
  { receipt: 'R001', date: '2026-12-01', staff: 'Staff 1', items: 5, total: 250 },
  { receipt: 'R002', date: '2026-12-02', staff: 'Staff 2', items: 3, total: 150 },
  { receipt: 'R003', date: '2026-12-03', staff: 'Staff 1', items: 8, total: 400 },
  { receipt: 'R004', date: '2026-12-04', staff: 'Staff 3', items: 2, total: 100 },
];

export default function Reports() {
  const [reportType, setReportType] = useState('Sales Report');
  const [fromDate, setFromDate] = useState('2026-12-01');
  const [toDate, setToDate] = useState('2026-12-31');
  const [report, setReport] = useState(salesData);

  const generateReport = () => {
    const filtered = salesData.filter(
      (sale) => sale.date >= fromDate && sale.date <= toDate
    );
    setReport(filtered);
  };

  const totalSales = report.reduce((sum, sale) => sum + sale.total, 0);
  const itemsSold = report.reduce((sum, sale) => sum + sale.items, 0);

  const cardStyle = {
    background: '#ffffff',
    padding: '20px',
    borderRadius: '10px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    flex: '1',
    minWidth: '150px',
  };

  return (
    <div style={{ padding: '25px', background: '#f8fafc', minHeight: '100vh' }}>
      <h1>Reports</h1>
      <p>View and generate your business reports.</p>

      <div style={{ background: '#fff', padding: '20px', borderRadius: '10px', marginBottom: '25px' }}>
        <h3>Generate Report</h3>

        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'end' }}>
          <div>
            <label>Report Type</label><br />
            <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
              <option>Sales Report</option>
              <option>Inventory Report</option>
            </select>
          </div>

          <div>
            <label>From</label><br />
            <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
          </div>

          <div>
            <label>To</label><br />
            <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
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
          <h2>8</h2>
        </div>

        <div style={cardStyle}>
          <p>Out of Stock Items</p>
          <h2>3</h2>
        </div>
      </div>

      <div style={{ background: '#fff', padding: '20px', borderRadius: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <h3>Report Details</h3>

          <div>
            <button onClick={() => exportCSV(report, 'sales-report.csv')}>
              Export CSV
            </button>

            {' '}

            <button onClick={() =>
              exportPDF(
                'Sales Report',
                ['Receipt No.', 'Date', 'Staff', 'Items', 'Total'],
                report.map((sale) => [
                  sale.receipt,
                  sale.date,
                  sale.staff,
                  sale.items,
                  `GH₵ ${sale.total}`,
                ])
              )
            }>
              Export PDF
            </button>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '15px' }}>
            <thead>
              <tr>
                {['Receipt No.', 'Date', 'Staff', 'Items', 'Total'].map((heading) => (
                  <th key={heading} style={{ padding: '12px', borderBottom: '1px solid #ddd', textAlign: 'left' }}>
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {report.map((sale) => (
                <tr key={sale.receipt}>
                  <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{sale.receipt}</td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{sale.date}</td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{sale.staff}</td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{sale.items}</td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>GH₵ {sale.total}</td>
                </tr>
              ))}

              {report.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ padding: '20px', textAlign: 'center' }}>
                    No records found for this date range.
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
