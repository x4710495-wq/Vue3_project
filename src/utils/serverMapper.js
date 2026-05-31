import { resolveMediaUrl } from '@/utils/media'

/**
 * @typedef {import('@/api/server').ApiServer} ApiServer
 * @typedef {import('@/data/serviceProvidersStore').ServiceProviderRecord} ServiceProviderRecord
 */

/**
 * @param {ApiServer} row
 * @param {Partial<ServiceProviderRecord>} [extra]
 * @returns {ServiceProviderRecord}
 */
export function mapApiServerToProvider(row, extra = {}) {
  const id = String(row.id)
  const certStatus = extra.certStatus ?? 'pending'

  return {
    adminId: String(row.id),
    id,
    username: row.username,
    nickname: row.realName,
    phone: row.phone || '',
    email: row.email || '',
    avatar: extra.avatar || '',
    balance: Number(row.balance) || 0,
    serviceCount: Number(row.serviceCount) || 0,
    rating: Number(row.rating) || 0,
    status: row.status === 1 ? 'active' : 'inactive',
    certStatus,
    realName: row.realName,
    contactAddress: row.address || '',
    idCardFront: resolveMediaUrl(row.idCardFront || extra.idCardFront || ''),
    idCardBack: extra.idCardBack || '',
    qualificationCert: extra.qualificationCert || '',
    certRemark: extra.certRemark || '',
  }
}

/** @param {'active' | 'inactive'} status */
export function providerStatusToApi(status) {
  return status === 'active' ? 1 : 0
}
