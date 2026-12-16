import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { NAV_LINKS } from './navLinks'

export default function BottomNav() {
    const { role } = useAuth()
    const links = NAV_LINKS.filter((link) => link.roles.includes(role))

    return (
        <nav className="bottom-nav" aria-label="Main">
            {links.map(({ to, shortLabel, icon: Icon }) => (
                <NavLink key={to} to={to} end>
                    <Icon size={20} aria-hidden="true" />
                    <span>{shortLabel}</span>
                </NavLink>
            ))}
        </nav>
    )
}