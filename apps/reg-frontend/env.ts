import { defineConfig, Schema } from '@julr/vite-plugin-validate-env'

const urlRule = { format: 'url', protocol: true, tld: false } as const

export default defineConfig({
  validator: 'builtin',
  schema: {
    VITE_API_ROOT_URL: Schema.string(urlRule),
    VITE_DOC_ROOT_URL: Schema.string(urlRule),
    VITE_INTERACT_ROOT_URL: Schema.string(urlRule),
    VITE_SSG_ROOT_URL: Schema.string(urlRule),
    VITE_INSTALL_URL: Schema.string(urlRule),
    VITE_ANALYTICS_URL: Schema.string(urlRule),
    VITE_LSKY_API_URL: Schema.string(urlRule),
    VITE_LSKY_API_TOKEN: Schema.string(),
    VITE_FILE_PICKER_URL: Schema.string(urlRule),
  },
})
