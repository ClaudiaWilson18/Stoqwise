import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { NAV_LINKS } from './navLinks'
import Logo from '../Logo'
export default function Sidebar() {
    const { role } = useAuth()

    const links = NAV_LINKS.filter((link) => link.roles.includes(role))

    return (
        <nav className="sidebar" style={{ width: 220, padding: 16, borderRight: '1px solid #ddd' }}>
            <h2 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Logo size={32} />
                <span>Stoqwise</span>
            </h2>            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                {links.map(({ to, label, icon: Icon }) => (
                    <li key={to}>
                        <NavLink
                            to={to}
                            end
                            style={({ isActive }) => ({
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                                minHeight: 44,
                                padding: '0 8px',
                                textDecoration: 'none',
                                fontWeight: isActive ? 'bold' : 'normal',
                            })}
                        >
                            <Icon size={18} aria-hidden="true" />
                            <span>{label}</span>
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    )
}