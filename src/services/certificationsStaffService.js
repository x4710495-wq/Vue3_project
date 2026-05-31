import { createServerCertification, fetchServerCertificationStatus } from '@/api/certification'
import {
  mapApiCertificationToStaffProfile,
  uploadResultToCertImagePath,
} from '@/utils/certificationMapper'
import { certificationsVersion } from '@/data/certificationsVersion'

function bump() {
  certificationsVersion.value += 1
}

/** @returns {Promise<ReturnType<typeof mapApiCertificationToStaffProfile>>} */
export async function loadMyCertificationStatus() {
  try {
    const data = await fetchServerCertificationStatus()
    return mapApiCertificationToStaffProfile(data)
  } catch {
    return mapApiCertificationToStaffProfile(null)
  }
}

/**
 * @param {{
 *   realName: string
 *   phone: string
 *   contactAddress: string
 *   idCardFront: string
 *   qualificationCert?: string
 * }} form
 */
export async function submitServerCertification(form) {
  const idCardFront = uploadResultToCertImagePath(form.idCardFront)
  if (!idCardFront) throw new Error('请上传身份证正面')

  const qualificationCert = form.qualificationCert
    ? uploadResultToCertImagePath(form.qualificationCert)
    : undefined

  const result = await createServerCertification({
    realName: form.realName,
    phone: form.phone,
    address: form.contactAddress,
    idCardFront,
    qualificationCert,
  })
  bump()
  return result
}
