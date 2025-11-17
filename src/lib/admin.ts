import type { User } from 'firebase/auth';

export function isAdminUser(user: User | null): boolean {
  if (!user) return false;
  const emails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || '').split(',').map(e => e.trim()).filter(Boolean);
  const uids = (process.env.NEXT_PUBLIC_ADMIN_UIDS || '').split(',').map(e => e.trim()).filter(Boolean);
  if (emails.length > 0 && user.email) {
    if (emails.includes(user.email)) return true;
  }
  if (uids.length > 0) {
    if (uids.includes(user.uid)) return true;
  }
  return false;
}

export async function hasAdminClaim(user: User | null): Promise<boolean> {
  if (!user) return false;
  try {
    const token = await user.getIdTokenResult(true);
    return !!token.claims?.admin;
  } catch {
    return false;
  }
}