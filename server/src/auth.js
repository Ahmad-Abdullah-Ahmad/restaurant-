import jwt from 'jsonwebtoken';
import { db } from './db.js';

export const JWT_SECRET = process.env.JWT_SECRET || 'vibedine-dev-secret-change-me';

export const ROLES = ['admin', 'manager', 'waiter', 'kitchen', 'rider'];

/**
 * Permission matrix — single source of truth for RBAC.
 * Every protected route declares the permission it needs.
 */
export const PERMISSIONS = {
  'dashboard:view': ['admin', 'manager', 'waiter'],
  'tables:view': ['admin', 'manager', 'waiter'],
  'tables:manage': ['admin', 'manager'],
  'tables:checkout': ['admin', 'manager', 'waiter'],
  'orders:view': ['admin', 'manager', 'waiter', 'kitchen'],
  'orders:create': ['admin', 'manager', 'waiter'],
  'orders:update': ['admin', 'manager', 'waiter', 'kitchen', 'rider'],
  'orders:cancel': ['admin', 'manager'],
  'orders:payment': ['admin', 'manager', 'waiter'],
  'orders:assign': ['admin', 'manager'],
  'kitchen:operate': ['admin', 'manager', 'kitchen'],
  'requests:view': ['admin', 'manager', 'waiter'],
  'requests:handle': ['admin', 'manager', 'waiter'],
  'menu:view': ['admin', 'manager', 'waiter', 'kitchen'],
  'menu:manage': ['admin', 'manager'],
  'menu:availability': ['admin', 'manager', 'kitchen'],
  'inventory:view': ['admin', 'manager', 'kitchen'],
  'inventory:manage': ['admin', 'manager'],
  'finance:view': ['admin', 'manager'],
  'finance:manage': ['admin', 'manager'],
  'crm:view': ['admin', 'manager'],
  'crm:manage': ['admin', 'manager'],
  'delivery:view': ['admin', 'manager'],
  'rider:operate': ['rider'],
  'staff:view': ['admin', 'manager'],
  'staff:manage': ['admin'],
  'settings:manage': ['admin'],
};

/** Status transitions each role may perform on an order */
export const TRANSITIONS = {
  kitchen: { pending: ['preparing'], accepted: ['preparing'], preparing: ['ready'], ready: ['preparing'] },
  waiter: { pending: ['accepted'], accepted: [], ready: ['served', 'completed'], served: ['completed'] },
  rider: { ready: ['out_for_delivery'], preparing: [], out_for_delivery: ['delivered'] },
};

export const can = (role, perm) => role === 'admin' || (PERMISSIONS[perm] || []).includes(role);

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token) {
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = db().users.find((u) => u.id === payload.sub && u.active);
    return user || null;
  } catch {
    return null;
  }
}

export const publicUser = (u) => {
  if (!u) return null;
  const { passwordHash, ...rest } = u;
  return rest;
};

/** Express middleware: require auth + one permission */
export function requirePerm(perm) {
  return (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    const user = token && verifyToken(token);
    if (!user) return res.status(401).json({ error: 'Not authenticated' });
    if (perm && !can(user.role, perm)) return res.status(403).json({ error: `Your role (${user.role}) cannot do this` });
    req.user = user;
    next();
  };
}
