import { LayoutDashboard, Package, ShoppingCart, ClipboardList, TrendingUp, Users } from 'lucide-react'
export const NAV_LINKS = [
    { to: '/dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard, roles: ['Admin', 'Sales Staff'] },
    { to: '/inventory', label: 'Inventory', shortLabel: 'Stock', icon: Package, roles: ['Admin'] },
    { to: '/sales/new', label: 'Record sale', shortLabel: 'Sell', icon: ShoppingCart, roles: ['Admin', 'Sales Staff'] },
    { to: '/sales', label: 'Sales history', shortLabel: 'History', icon: ClipboardList, roles: ['Admin', 'Sales Staff'] },
    { to: '/reports', label: 'Reports', shortLabel: 'Reports', icon: TrendingUp, roles: ['Admin'] },
    { to: '/users', label: 'Users', shortLabel: 'Users', icon: Users, roles: ['Admin'] },]