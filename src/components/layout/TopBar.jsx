import { useLocation, useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import Logo from '../Logo'

const PAGE_TITLES = {
    '/dashboard': 'Dashboard',
    '/inventory': 'Inventory',
    '/inventory/new': 'Product form',
    '/sales/new': 'Record sale',
    '/receipt': 'Receipt',
    '/sales': 'Sales history',
    '/reports': 'Reports',
    '/users': 'Users',}

export default function TopBar({ onMenuClick }) {    const { pathname } = useLocation()
    const navigate = useNavigate()

    const { user, dispatch } = useAuth()

    const title = PAGE_TITLES[pathname] || 'Stoqwise'

    function handleLogout() {
        dispatch({ type: 'LOGOUT' })
        navigate('/login')
    }

    return (
        <header
            className="topbar"
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 16px',
                minHeight: 64,
                borderBottom: '1px solid #ddd',
            }}
        >
            <button type="button" className="topbar-menu" onClick={onMenuClick}>
                Menu
            </button>
            <span className="topbar-brand">
    <Logo size={28} />
    <span>Stoqwise</span>
</span>
            <h1 className="topbar-title" style={{ margin: 0, fontSize: 20 }}>{title}</h1>            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
       <span className="topbar-user">
                  {user?.name} ({user?.role})
        </span>
                <button
                    onClick={handleLogout}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        minHeight: 44,
                        padding: '0 12px',
                        cursor: 'pointer',
                    }}
                >
                    <LogOut size={18} aria-hidden="true" />
                    <span>Log out</span>
                </button>
            </div>
        </header>
    )
}