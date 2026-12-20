import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { siteSettings, staticSite } from './scripts/static-site'

const contentPolicy = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' https://yapiko.ua",
  "font-src 'self'",
  "connect-src 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')

const securityHeaders = {
  'Content-Security-Policy': `${contentPolicy}; frame-ancestors 'none'`,
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), geolocation=(), microphone=(), payment=()',
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'YAPIKO_')
  const settings = siteSettings(env)

  return {
    base: settings.base,
    define: { 'import.meta.env.YAPIKO_SITE_URL': JSON.stringify(settings.publicUrl ?? '') },
    preview: { headers: securityHeaders },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('/src/data/menu/') && id.endsWith('.json')) return 'catalogue-data'
          },
        },
      },
    },
    plugins: [
      react(),
      staticSite(settings, contentPolicy),
      {
        name: 'yapiko-netlify-headers',
        apply: 'build',
        generateBundle() {
          const rules = Object.entries(securityHeaders).map(([header, value]) => `  ${header}: ${value}`)
          this.emitFile({ type: 'asset', fileName: '_headers', source: ['/*', ...rules, ''].join('\n') })
        },
      },
    ],
  }
})
