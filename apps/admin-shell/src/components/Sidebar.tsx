import { Sidebar as UISidebar } from '@repo/ui'

const navItems = [
  { to: '/', label: 'Dashboard' },
  { to: '/reports', label: 'Reports' },
  { to: '/loyalty', label: 'Loyalty Program' },
]

export function Sidebar() {
  return <UISidebar title="Admin Panel" items={navItems} />
}
