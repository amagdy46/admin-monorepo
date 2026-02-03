import { z } from 'zod'

export const tiersSearchSchema = z.object({
  page: z.number().min(1).catch(1),
  status: z.enum(['active', 'inactive', 'all']).catch('all'),
})

export type TiersSearchParams = z.infer<typeof tiersSearchSchema>
