const filePickerUrl = import.meta.env.VITE_FILE_PICKER_URL

export const ENV = {
  ssgRootUrl: import.meta.env.VITE_SSG_ROOT_URL || 'https://bvecs.zbx1425.cn',
  apiRootUrl: import.meta.env.VITE_API_ROOT_URL,
  docRootUrl: import.meta.env.VITE_DOC_ROOT_URL,
  interactRootUrl: import.meta.env.VITE_INTERACT_ROOT_URL,
  interactOrigin: new URL(import.meta.env.VITE_INTERACT_ROOT_URL).origin,
  installEndpoint: import.meta.env.VITE_INSTALL_URL,
  analyticsUrl: import.meta.env.VITE_ANALYTICS_URL,
  lskyApiUrl: import.meta.env.VITE_LSKY_API_URL,
  lskyApiToken: import.meta.env.VITE_LSKY_API_TOKEN,
  filePickerUrl,
  filePickerOrigin: new URL(filePickerUrl).origin,
} as const
