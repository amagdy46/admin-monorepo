import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { zodValidator } from '@tanstack/zod-adapter'
import { z } from 'zod'
import { Card, Button } from '@repo/ui'
import { useTiers } from '@repo/loyalty-module'

const tiersSearchSchema = z.object({
  page: z.number().min(1).catch(1),
  status: z.enum(['active', 'inactive', 'all']).catch('all'),
})

export const Route = createFileRoute('/loyalty/tiers')({
  validateSearch: zodValidator(tiersSearchSchema),
  component: TiersPage,
})

function TiersPage() {
  const { page, status } = Route.useSearch()
  const navigate = useNavigate()
  const { data: tiers, isLoading, error } = useTiers(status)

  const handleStatusChange = (newStatus: 'active' | 'inactive' | 'all') => {
    navigate({
      to: '/loyalty/tiers',
      search: { status: newStatus, page: 1 },
    })
  }

  if (isLoading) {
    return (
      <Card>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <div className="text-red-500">Error loading tiers</div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <Button
            variant={status === 'all' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => handleStatusChange('all')}
          >
            All
          </Button>
          <Button
            variant={status === 'active' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => handleStatusChange('active')}
          >
            Active
          </Button>
          <Button
            variant={status === 'inactive' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => handleStatusChange('inactive')}
          >
            Inactive
          </Button>
        </div>
        <div className="text-sm text-gray-600">
          Page: {page} | Status: {status}
        </div>
      </div>

      <div className="grid gap-4">
        {tiers?.map((tier) => (
          <Card key={tier.id}>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="text-lg font-semibold">{tier.name}</h3>
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      tier.status === 'active'
                        ? 'bg-green-100 text-green-600'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {tier.status}
                  </span>
                </div>
                <p className="text-gray-600 mt-1">
                  Minimum Points: {tier.minPoints.toLocaleString()}
                </p>
              </div>
            </div>
            <div className="mt-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Benefits:</h4>
              <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                {tier.benefits.map((benefit, index) => (
                  <li key={index}>{benefit}</li>
                ))}
              </ul>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
