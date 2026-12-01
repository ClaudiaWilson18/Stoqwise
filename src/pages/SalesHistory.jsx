import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Select, Table, Card } from '../components/ui';
import { useSales } from '../context/SalesContext';
import * as productService from '../data/productService';
import { seedSales } from '../data/sales';
import '../styles/sales-history.css';

const PAGE_SIZE = 10;
const ALL_STAFF = 'All staff';

// Reads saved sales if the service offers them, otherwise uses the seed data.
function loadSales() {
  if (typeof productService.getSales === 'function') return productService.getSales();
  return seedSales;
}

// Turns an ISO date into YYYY-MM-DD in the user's local time, for date filtering.
function toDay(iso) {
  const d = new Date(iso);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

function formatDate(iso) {
  return new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
}

export default function SalesHistory() {
  const navigate = useNavigate();
  const { sales: contextSales } = useSales();

  // Use the shared context when it has sales, otherwise load them directly.
  const [loadedSales] = useState(() => loadSales());
  const allSales = contextSales.length > 0 ? contextSales : loadedSales;

  // Filter states
  const [receipt, setReceipt] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [staff, setStaff] = useState(ALL_STAFF);
  const [page, setPage] = useState(1);

  const staffOptions = useMemo(
    () => [ALL_STAFF, ...new Set(allSales.map((s) => s.staff))],
    [allSales]
  );

  // Filter, then sort newest first
  const filtered = useMemo(() => {
    const term = receipt.trim().toLowerCase();
    return allSales
      .filter((s) => {
        const day = toDay(s.date);
        const matchesReceipt = !term || s.receiptNumber.toLowerCase().includes(term);
        const matchesFrom = !fromDate || day >= fromDate;
        const matchesTo = !toDate || day <= toDate;
        const matchesStaff = staff === ALL_STAFF || s.staff === staff;
        return matchesReceipt && matchesFrom && matchesTo && matchesStaff;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [allSales, receipt, fromDate, toDate, staff]);

  // Pagination: 10 rows per page by slicing the array
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pageRows = filtered.slice(startIndex, startIndex + PAGE_SIZE);

  const rangeStart = filtered.length === 0 ? 0 : startIndex + 1;
  const rangeEnd = startIndex + pageRows.length;

  const dateRangeInvalid = fromDate && toDate && fromDate > toDate;
  const hasFilters = receipt || fromDate || toDate || staff !== ALL_STAFF;

  // Each filter change sends the user back to page 1
  const changeFilter = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  const clearFilters = () => {
    setReceipt('');
    setFromDate('');
    setToDate('');
    setStaff(ALL_STAFF);
    setPage(1);
  };

  const columns = [
    { key: 'receiptNumber', label: 'Receipt' },
    { key: 'date', label: 'Date', render: (s) => formatDate(s.date) },
    {
      key: 'items',
      label: 'Items',
      numeric: true,
      render: (s) => s.items.reduce((sum, it) => sum + it.quantity, 0),
    },
    {
      key: 'total',
      label: 'Total',
      numeric: true,
      render: (s) => `GH₵ ${s.total.toFixed(2)}`,
    },
    { key: 'staff', label: 'Sold by' },
    {
      key: 'details',
      label: 'Details',
      render: (s) => (
        <Button
          variant="secondary"
          onClick={() => navigate('/receipt', { state: { sale: s } })}
          aria-label={`View receipt ${s.receiptNumber}`}
        >
          View
        </Button>
      ),
    },
  ];

  return (
    <section className="history-page">
      <header className="history-header">
        <h1 className="history-title">Sales history</h1>
        <p className="history-subtitle">Find past sales by receipt, date or staff member.</p>
      </header>

      <Card>
        <div className="history-filters">
          <Input
            label="Receipt number"
            type="search"
            placeholder="e.g. RCP-0012"
            value={receipt}
            onChange={changeFilter(setReceipt)}
          />
          <Input
            label="From date"
            type="date"
            value={fromDate}
            onChange={changeFilter(setFromDate)}
          />
          <Input
            label="To date"
            type="date"
            value={toDate}
            onChange={changeFilter(setToDate)}
          />
          <Select
            label="Sold by"
            value={staff}
            onChange={changeFilter(setStaff)}
            options={staffOptions}
          />
        </div>

        {dateRangeInvalid && (
          <p className="history-warning" role="alert">
            The From date is after the To date. Change one of them to see results.
          </p>
        )}

        {hasFilters && (
          <div className="history-clear">
            <Button variant="secondary" onClick={clearFilters}>
              Clear filters
            </Button>
          </div>
        )}
      </Card>

      <Card>
        <Table
          columns={columns}
          rows={pageRows}
          rowKey="id"
          caption="Past sales"
          emptyMessage="No sales match these filters."
        />

        <div className="history-pager">
          <span className="history-count">
            Showing {rangeStart} to {rangeEnd} of {filtered.length} sales
          </span>
          <div className="history-pager-buttons">
            <Button
              variant="secondary"
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage <= 1}
            >
              Previous
            </Button>
            <span className="history-page-number">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="secondary"
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage >= totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>
    </section>
  );
}
