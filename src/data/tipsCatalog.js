/**
 * 居家贴士（用户端读取）
 */
import { tipCoverUrl as coverUrl } from '@/utils/homeTipMapper'

export {
  tipCoverUrl,
  htmlToParagraphs,
  loadUserHomeTipsPage,
  loadUserHomeTipDetail,
} from '@/data/homeTipsStore'

/** @deprecated 使用 loadUserHomeTipDetail */
export { loadUserHomeTipDetail as getTipById } from '@/data/homeTipsStore'

/** @deprecated 使用 tipCoverUrl */
export function heroImg(seedOrTip) {
  return coverUrl(seedOrTip)
}
