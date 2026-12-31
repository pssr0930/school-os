import { createHmac } from 'crypto';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

type Portal = 'admin' | 'staff' | 'agent';
const month = 30 * 24 * 60 * 60;
const options = {
  path: '/api', sameSite: 'strict' as const, httpOnly: true,
  secure: env.NODE_ENV === 'production'
};
const cookieName = (portal: Portal) => 'vidyut_' + portal;

export function sessionVersion(secret: string) {
  return createHmac('sha256', env.JWT_SECRET).update('vidyut-session:').update(secret).digest('hex');
}

export function signSession(user: object, credential: string, remember: boolean) {
  return jwt.sign(remember ? { ...user, version: sessionVersion(credential) } : user,
    env.JWT_SECRET, { expiresIn: remember ? month : env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] });
}

export function sendSession(res: Response, portal: Portal, token: string, remember: boolean) {
  res.set('Cache-Control', 'no-store');
  if (!remember) {
    res.clearCookie(cookieName(portal), options);
    return { token };
  }
  res.cookie(cookieName(portal), token, { ...options, maxAge: month * 1000 });
  return { remembered: true };
}

export function clearSession(res: Response, portal: Portal) {
  res.clearCookie(cookieName(portal), options);
}

// Cookies are opt-in per portal and require a same-origin custom header.
export function readSession(req: Request, allowed: Portal[]) {
  const auth = req.headers.authorization;
  if (auth?.startsWith('Bearer ')) return auth.slice(7).trim();
  const portal = req.get('X-Vidyut-Portal') as Portal;
  if (!allowed.includes(portal)) return '';
  const prefix = cookieName(portal) + '=';
  return req.headers.cookie?.split(/;\s*/).find(part => part.startsWith(prefix))?.slice(prefix.length) || '';
}
