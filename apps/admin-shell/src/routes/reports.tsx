import { createFileRoute } from '@tanstack/react-router'
import { zodValidator } from '@tanstack/zod-adapter'
import { z } from 'zod'
import { Card, Button } from '@repo/ui'

const reportsSearchSchema = z.object({
  page: z.number().min(1).catch(1),
  sortBy: z.enum(['date', 'amount', 'customer']).catch('date'),
  order: z.enum(['asc', 'desc']).catch('desc'),
})

export const Route = createFileRoute('/reports')({
  validateSearch: zodValidator(reportsSearchSchema),
  component: ReportsPage,
})

function ReportsPage() {
  const { page, sortBy, order } = Route.useSearch()
  const navigate = Route.useNavigate()

  const mockReports = [
    { id: 1, date: '2024-01-15', customer: 'Acme Corp', amount: 15000 },
    { id: 2, date: '2024-01-14', customer: 'Tech Inc', amount: 8500 },
    { id: 3, date: '2024-01-13', customer: 'Global Ltd', amount: 22000 },
    { id: 4, date: '2024-01-12', customer: 'StartupXYZ', amount: 5200 },
  ]

  const handleSortChange = (newSortBy: typeof sortBy) => {
    navigate({
      search: {
        page: 1,
        sortBy: newSortBy,
        order: sortBy === newSortBy && order === 'asc' ? 'desc' : 'asc',
      },
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Sales Reports</h1>
        <p className="text-gray-600 mt-1">View and analyze sales data</p>
      </div>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={sortBy === 'date' ? 'primary' : 'secondary'}
              onClick={() => handleSortChange('date')}
            >
              Date {sortBy === 'date' && (order === 'asc' ? '↑' : '↓')}
            </Button>
            <Button
              size="sm"
              variant={sortBy === 'amount' ? 'primary' : 'secondary'}
              onClick={() => handleSortChange('amount')}
            >
              Amount {sortBy === 'amount' && (order === 'asc' ? '↑' : '↓')}
            </Button>
            <Button
              size="sm"
              variant={sortBy === 'customer' ? 'primary' : 'secondary'}
              onClick={() => handleSortChange('customer')}
            >
              Customer {sortBy === 'customer' && (order === 'asc' ? '↑' : '↓')}
            </Button>
          </div>
          <div className="text-sm text-gray-600">
            Page: {page} | Sort: {sortBy} ({order})
          </div>
        </div>

        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 font-medium text-gray-700">Date</th>
              <th className="text-left py-3 px-4 font-medium text-gray-700">Customer</th>
              <th className="text-right py-3 px-4 font-medium text-gray-700">Amount</th>
            </tr>
          </thead>
          <tbody>
            {mockReports.map((report) => (
              <tr key={report.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-3 px-4">{report.date}</td>
                <td className="py-3 px-4">{report.customer}</td>
                <td className="py-3 px-4 text-right font-medium">
                  ${report.amount.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
