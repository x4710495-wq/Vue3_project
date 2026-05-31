import { shallowRef } from 'vue'

/** 收藏数据变更时递增，供列表页 watch 刷新 */
export const favoritesVersion = shallowRef(0)
