import { useState } from 'react'
import logoMark from '../assets/logo-mark.svg'
import DashboardPage from '../pages/DashboardPage'
import AssetsPage from '../pages/AssetsPage'
import TransferRequestsPage from '../pages/TransferRequestsPage'
import AllocationsPage from '../pages/AllocationsPage'
import BookingsPage from '../pages/BookingsPage'
import DepartmentsPage from '../pages/DepartmentsPage'
import CategoriesPage from '../pages/CategoriesPage'
import EmployeesPage from '../pages/EmployeesPage'
import MaintenancePage from '../pages/MaintenancePage'
import AuditPage from '../pages/AuditPage'
import ReportsPage from '../pages/ReportsPage'
import NotificationsPage from '../pages/NotificationsPage'
import ActivityLogPage from '../pages/ActivityLogPage'

const ALL_ROLES = ['admin', 'asset_manager', 'department_head', 'employee']

// Mirrors the User Roles matrix from the problem statement: Admin sees every
// tab; other roles are limited to only the screens their role's bullet list
// actually covers.
const navItems = [
  { key: 'dashboard', label: 'Dashboard', roles: ALL_ROLES },
  { key: 'assets', label: 'Assets', roles: ALL_ROLES },
  { key: 'requests', label: 'Requests', roles: ALL_ROLES },
  { key: 'allocations', label: 'Allocations', roles: ['admin', 'asset_manager', 'department_head'] },
  { key: 'bookings', label: 'Bookings', roles: ALL_ROLES },
  { key: 'departments', label: 'Departments', roles: ['admin'] },
  { key: 'categories', label: 'Categories', roles: ['admin'] },
  { key: 'employees', label: 'Employees', roles: ['admin'] },
  { key: 'maintenance', label: 'Maintenance', roles: ['admin', 'asset_manager', 'employee'] },
  { key: 'audit', label: 'Audits', roles: ['admin', 'asset_manager'] },
  { key: 'reports', label: 'Reports', roles: ['admin'] },
  { key: 'notifications', label: 'Notifications', roles: ALL_ROLES },
  { key: 'activity', label: 'Activity Log', roles: ALL_ROLES },
]

function Dashboard({ user, token, onLogout }) {
  const [activeTab, setActiveTab] = useState('dashboard')
  const role = user.role || 'employee'
  const visibleNavItems = navItems.filter((item) => item.roles.includes(role))

  const renderPage = () => {
    const allowedTab = visibleNavItems.some((item) => item.key === activeTab) ? activeTab : 'dashboard'
    switch (allowedTab) {
      case 'assets':
        return <AssetsPage token={token} />
      case 'requests':
        return <TransferRequestsPage token={token} />
      case 'allocations':
        return <AllocationsPage token={token} />
      case 'bookings':
        return <BookingsPage token={token} />
      case 'departments':
        return <DepartmentsPage token={token} />
      case 'categories':
        return <CategoriesPage token={token} />
      case 'employees':
        return <EmployeesPage token={token} />
      case 'maintenance':
        return <MaintenancePage token={token} />
      case 'audit':
        return <AuditPage token={token} />
      case 'reports':
        return <ReportsPage token={token} />
      case 'notifications':
        return <NotificationsPage token={token} />
      case 'activity':
        return <ActivityLogPage token={token} />
      default:
        return <DashboardPage token={token} />
    }
  }

  return (
    <div className="dashboard-page">
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <img src={logoMark} alt="AssetFlow" className="sidebar-logo-image" />
          <div>
            <p className="sidebar-title">AssetFlow</p>
            <p className="sidebar-subtitle">Asset Management</p>
          </div>
        </div>

        <div className="sidebar-menu">
          {visibleNavItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={item.key === activeTab ? 'sidebar-item active' : 'sidebar-item'}
              onClick={() => setActiveTab(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="sidebar-footer">
          <p className="sidebar-footer-label">Logged in as</p>
          <p className="sidebar-user">{user.name}</p>
          <button type="button" className="logout-link" onClick={onLogout}>
            Sign out
          </button>
        </div>
      </aside>

      <main className="dashboard-main page-shell-content">
        <div className="dashboard-header">
          <div>
            <p className="eyebrow">Welcome back</p>
            <h1>Hello, {user.name}</h1>
            <p className="sync-copy">Use the sidebar to navigate inventory, requests, audits, reports, and notifications.</p>
          </div>
        </div>

        {renderPage()}
      </main>
    </div>
  )
}

export default Dashboard
