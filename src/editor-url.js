const configured = import.meta.env.VITE_EDITOR_URL || 'https://saikumar305.github.io/folia/'
const base = new URL(configured)
if (base.protocol !== 'https:' || base.username || base.password || base.search || base.hash) {
  throw new Error('VITE_EDITOR_URL must be an HTTPS base URL')
}
if (!base.pathname.endsWith('/')) base.pathname += '/'
export const editorUrl = base.href
export const privacyUrl = new URL('privacy.html', base).href
