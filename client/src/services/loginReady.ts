import axios from 'axios';
import { inPreview } from '../demo/session';

let pending: Promise<void> | undefined;
let lastReady = 0;

// Retry only the credential-free probe. A slow startup must never cause
// a second password submission or a retry of an invalid login.
async function waitForServer() {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await axios.get('/api/auth/ready', { timeout: 18000 });
      if (response.status !== 204) throw new Error('Login service unavailable');
      lastReady = Date.now();
      return;
    } catch (error) {
      if (!axios.isAxiosError(error)) throw error;
      const status = error.response?.status;
      // An older server may still be handling requests during a rollout.
      if (status === 404) return;
      if (attempt >= 3 || (status && ![502, 503, 504].includes(status))) throw error;
      await new Promise(resolve => window.setTimeout(resolve, 3000));
    }
  }
}

export function prepareLogin() {
  if (inPreview || Date.now() - lastReady < 30000) return Promise.resolve();
  return pending ??= waitForServer().finally(() => { pending = undefined; });
}
