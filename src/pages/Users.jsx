import { useState } from 'react';
import { Button, Card, Table } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { getUsers, updateUserRole } from '../data/productService';
import '../styles/users.css';

export default function Users() {
    const { user } = useAuth();
    const [users, setUsers] = useState(() => getUsers());
    const [message, setMessage] = useState(null);

    const changeRole = (target) => {
        const newRole = target.role === 'Admin' ? 'Sales Staff' : 'Admin';
        const result = updateUserRole(target.id, newRole);
        if (!result.ok) {
            setMessage({ type: 'error', text: result.error });
            return;
        }
        setUsers(getUsers());
        setMessage({ type: 'success', text: `${target.name} is now ${newRole}.` });
    };

    const columns = [
        { key: 'name', label: 'Name' },
        { key: 'username', label: 'Username' },
        {
            key: 'role',
            label: 'Role',
            render: (u) => (
                <span className={`users-role ${u.role === 'Admin' ? 'users-role--admin' : ''}`}>
          {u.role}
        </span>
            ),
        },
        {
            key: 'action',
            label: 'Action',
            render: (u) =>
                u.id === user?.id ? (
                    <span className="users-you">(you)</span>
                ) : (
                    <Button variant="secondary" onClick={() => changeRole(u)}>
                        {u.role === 'Admin' ? 'Make staff' : 'Make admin'}
                    </Button>
                ),
        },
    ];

    return (
        <section className="users-page">
            <header>
                <h1 className="users-title">Users</h1>
                <p className="users-subtitle">
                    Choose who can use the Admin screens. A changed role applies the next time that person logs in.
                </p>
            </header>

            {message && (
                <p
                    className={`users-message users-message--${message.type}`}
                    role={message.type === 'error' ? 'alert' : 'status'}
                >
                    {message.text}
                </p>
            )}

            <Card>
                <Table
                    columns={columns}
                    rows={users}
                    rowKey="id"
                    caption="Users"
                    emptyMessage="No users yet."
                />
            </Card>
        </section>
    );
}