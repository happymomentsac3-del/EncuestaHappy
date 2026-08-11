import crypto from 'crypto';

function secret() {
  return process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD || 'happy-moments-dev-secret';
}

export function signSession() {
  return crypto.createHmac('sha256', secret()).update('admin-session').digest('hex');
}

export function isValidSession(token) {
  if (!token) return false;
  return token === signSession();
}
