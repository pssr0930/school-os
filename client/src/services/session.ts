export type Portal = 'admin' | 'staff' | 'agent';
const lastPortal = 'vidyut.remembered';
const cookieMarker = 'http-only';
export const tokenKey = (portal: Portal) => portal === 'agent' ? 'agent_token' : 'school_os_' + portal + '_token';

export function currentPortal(): Portal | undefined {
  const portal = window.location.pathname.split('/')[1];
  if (portal === 'admin' || portal === 'staff' || portal === 'agent') return portal;
  return undefined;
}

export function rememberedPortal(): Portal | undefined {
  const portal = localStorage.getItem(lastPortal);
  if (portal !== 'admin' && portal !== 'staff' && portal !== 'agent') return;
  if (localStorage.getItem(tokenKey(portal)) === cookieMarker) return portal;
  return undefined;
}

export function saveSession(portal: Portal, token: string | undefined, remembered: boolean) {
  // The actual 30-day credential stays in an HttpOnly cookie.
  if (remembered) {
    localStorage.setItem(tokenKey(portal), cookieMarker);
    localStorage.setItem(lastPortal, portal);
  } else if (token) {
    localStorage.setItem(tokenKey(portal), token);
    localStorage.removeItem(lastPortal);
  }
}

export function sessionHeaders(portal: Portal) {
  const token = localStorage.getItem(tokenKey(portal));
  if (token === cookieMarker) return { 'X-Vidyut-Portal': portal };
  if (token) return { Authorization: 'Bearer ' + token };
  return {};
}

export function forgetSession(portal: Portal) {
  if (localStorage.getItem(lastPortal) === portal) localStorage.removeItem(lastPortal);
  localStorage.removeItem(tokenKey(portal));
  if (portal === 'agent') {
    localStorage.removeItem('agent_data');
    if (localStorage.getItem('agent_impersonating_school')) forgetSession('admin');
  }
  if (portal === 'admin') {
    localStorage.removeItem('agent_impersonating_school');
    localStorage.removeItem('selected_school_code');
    localStorage.removeItem('selected_school_data');
  }
}
