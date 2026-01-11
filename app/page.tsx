import DashboardLayout from '@/components/layout/DashboardLayout'
import OverviewDashboard from '@/components/dashboard/OverviewDashboard'

export default function HomePage() {
  return (
    <DashboardLayout>
      <OverviewDashboard />
    </DashboardLayout>
  )
}
