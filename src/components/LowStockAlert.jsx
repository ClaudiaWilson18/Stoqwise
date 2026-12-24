import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Banner from './ui/Banner';
import Button from './ui/Button';
import { getLowStockItems, getStockStatus } from '../utils/stock';
import '../styles/lowstock.css';

const MAX_ROWS = 8;

// Out of stock first, then the lowest quantity first.
function byUrgency(a, b) {
    const aOut = a.quantity <= 0 ? 0 : 1;
    const bOut = b.quantity <= 0 ? 0 : 1;
    return aOut - bOut || a.quantity - b.quantity;
}

export default function LowStockAlert({ products }) {
    const navigate = useNavigate();
    const { role } = useAuth();
    const [open, setOpen] = useState(false);
    const items = getLowStockItems(products).sort(byUrgency);

    if (items.length === 0) return null;

    const outCount = items.filter((p) => p.quantity <= 0).length;
    const lowCount = items.length - outCount;
    const shown = items.slice(0, MAX_ROWS);

    const parts = [];
    if (lowCount > 0) parts.push(`${lowCount} low on stock`);
    if (outCount > 0) parts.push(`${outCount} out of stock`);
    const message = `${items.length} ${items.length === 1 ? 'product needs' : 'products need'} attention: ${parts.join(', ')}.`;

    return (
        <section className="low-stock" aria-label="Low stock">
            <Banner
                variant="warning"
                label="Low stock"
                action={
                    <Button
                        variant="secondary"
                        onClick={() => setOpen(!open)}
                        aria-expanded={open}
                        aria-controls="low-stock-list"
                    >
                        {open ? 'Hide items' : 'View items'}
                    </Button>
                }
            >
                {message}
            </Banner>

            {open && (
                <div id="low-stock-list" className="low-stock__list">
                    <h2 className="low-stock__heading">Low-stock items</h2>

                    <div className="low-stock__scroll">
                        <table className="low-stock__table">
                            <thead>
                            <tr>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Threshold</th>
                                <th>Status</th>
                            </tr>
                            </thead>
                            <tbody>
                            {shown.map((p) => {
                                const status = getStockStatus(p);
                                return (
                                    <tr key={p.id}>
                                        <td>{p.name}</td>
                                        <td>{p.quantity}</td>
                                        <td>{p.threshold}</td>
                                        <td>
                        <span
                            className={`low-stock__tag ${
                                status === 'Out of stock' ? 'low-stock__tag--out' : 'low-stock__tag--low'
                            }`}
                        >
                          {status}
                        </span>
                                        </td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    </div>

                    {items.length > MAX_ROWS && (
                        <p className="low-stock__more">and {items.length - MAX_ROWS} more.</p>
                    )}

                    {role === 'Admin' && (
                        <div>
                            <Button variant="secondary" onClick={() => navigate('/inventory?status=low')}>
                                Open in Inventory
                            </Button>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}