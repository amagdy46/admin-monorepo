import { Link, useRouterState } from '@tanstack/react-router'
import type { ReactNode } from 'react'

interface NavItem {
  to: string
  label: string
  icon?: ReactNode
}

interface SidebarProps {
  title: string
  items: NavItem[]
}

export function Sidebar({ title, items }: SidebarProps) {
  const routerState = useRouterState()
  const currentPath = routerState.location.pathname

  return (
    <aside className="w-64 min-h-screen bg-slate-800 text-slate-200 flex flex-col">
      <div className="p-6">
        <h1 className="text-xl font-bold">{title}</h1>
      </div>
      <nav className="flex-1 px-4">
        <ul className="space-y-1">
          {items.map((item) => {
            const isActive = currentPath === item.to ||
              (item.to !== '/' && currentPath.startsWith(item.to))

            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-blue-500 text-white'
                      : 'hover:bg-slate-700'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}
