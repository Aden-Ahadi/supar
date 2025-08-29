import { Suspense } from 'react'
import { ScheduleSetupForm } from '@/components/scheduling/schedule-setup-form'

export default function ScheduleSetupPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ScheduleSetupForm />
    </Suspense>
  )
}
