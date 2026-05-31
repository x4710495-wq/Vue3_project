/**
 * 用户端家政服务目录（对接后端 /services 接口）
 */
export { catalogVersion } from '@/data/adminServicesStore'
export {
  loadUserServicesPage,
  loadServiceDetail,
  getCachedServiceDetail,
  loadEnabledCategories,
  userCatalogLoading,
} from '@/services/servicesCatalogService'
