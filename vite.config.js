import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

const API_PROXY_TARGET = 'https://ylzxcxsrizhv.sealoshzh.site'
/** 避免与 Sealos 网关将 /api 直连后端的规则冲突 */
const API_PROXY_PATH = '/app-api'

/** @param {import('vite').ProxyOptions} [overrides] */
function apiProxy(overrides = {}) {
  return {
    target: API_PROXY_TARGET,
    changeOrigin: true,
    secure: true,
    configure: (proxy) => {
      proxy.on('proxyReq', (proxyReq) => {
        proxyReq.removeHeader('origin')
        proxyReq.removeHeader('referer')
      })
    },
    ...overrides,
  }
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const proxyTarget = env.VITE_API_PROXY_TARGET || API_PROXY_TARGET

  return {
  plugins: [
    vue(),
  ],
  server: {
    host: "0.0.0.0",
    port: "3000",
    allowedHosts: true,
    proxy: {
      [API_PROXY_PATH]: apiProxy({
        target: proxyTarget,
        rewrite: (path) => path.replace(new RegExp(`^${API_PROXY_PATH}`), ''),
      }),
    },
  },
  preview: {
    host: "0.0.0.0",
    port: 3000,
    proxy: {
      [API_PROXY_PATH]: apiProxy({
        target: proxyTarget,
        rewrite: (path) => path.replace(new RegExp(`^${API_PROXY_PATH}`), ''),
      }),
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  }
  }
})
