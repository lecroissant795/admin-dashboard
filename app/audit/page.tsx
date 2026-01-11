import DashboardLayout from '@/components/layout/DashboardLayout'
import AuditLogViewer from '@/components/audit/AuditLogViewer'

export default function AuditPage() {
  return (
    <DashboardLayout>
      <AuditLogViewer />
    </DashboardLayout>
  )
}
