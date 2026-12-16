import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import TopBar from './TopBar'
import BottomNav from './BottomNav'
import './layout.css'
export default function AppLayout() {
    const [menuOpen, setMenuOpen] = useState(false)

    return (
        <div
            className={menuOpen ? 'app-layout menu-open' : 'app-layout'}
            style={{ display: 'flex', minHeight: '100vh' }}
            onClick={(e) => e.target.closest('.sidebar a') && setMenuOpen(false)}
        >            <Sidebar />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <TopBar onMenuClick={() => setMenuOpen(!menuOpen)} />
                <main className="app-main" style={{ flex: 1, padding: 16 }}>
                    <Outlet />
                </main>
            </div>
            <BottomNav />
        </div>
    )
}