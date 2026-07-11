export const ROLES = {
  STUDENT: 'STUDENT',
  SELLER: 'SELLER',
  BUYER: 'BUYER',
  ADMIN: 'ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN',
} as const;

export type UserRole = typeof ROLES[keyof typeof ROLES];
export const ALL_ROLES = Object.values(ROLES);
