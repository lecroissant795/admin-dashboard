import DashboardLayout from '@/components/layout/DashboardLayout'
import AdminSettingsModule from '@/components/admin/AdminSettingsModule'

export default function AdminPage() {
  return (
    <DashboardLayout>
      <AdminSettingsModule />
    </DashboardLayout>
  )
}
