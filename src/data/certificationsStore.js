/**
 * 服务者认证（/server/certifications、/admin/certifications）
 */
export { certificationsVersion } from '@/data/certificationsVersion'

export { loadMyCertificationStatus, submitServerCertification } from '@/services/certificationsStaffService'

export {
  loadAdminCertificationsPage,
  auditCertificationByAdmin,
} from '@/services/certificationsAdminService'
