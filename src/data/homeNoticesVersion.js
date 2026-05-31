import { shallowRef } from 'vue'

/** 公告数据变更时递增，供首页轮播等刷新 */
export const homeNoticesVersion = shallowRef(0)
