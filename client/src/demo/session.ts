// Preview is a separate document. Its router and API transport share this
// immutable choice for their entire lifetime, including pending requests.
export const inPreview = /^\/preview(?:\/|$)/.test(window.location.pathname);
const key = 'vidyut.preview.school';
export const previewPath = '/preview/admin/dashboard';

export function previewSchoolName() {
  try { return sessionStorage.getItem(key) || ''; } catch { return ''; }
}

export function openPreview(name: string) {
  try { sessionStorage.setItem(key, name.trim().slice(0, 160)); } catch { /* use the sample school */ }
  window.location.assign(previewPath);
}
