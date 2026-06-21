import { createClient } from '@blinkdotnew/sdk'

export const blink = createClient({
  projectId: import.meta.env.VITE_BLINK_PROJECT_ID || 'hacker-hub-csi-tgaaa8gj',
  publishableKey: import.meta.env.VITE_BLINK_PUBLISHABLE_KEY || 'blnk_pk_ttjSVOkKDoscjVMq9WL57xKOAe1dpu0o',
  authRequired: false,
  auth: { mode: 'managed' },
})
