export {};

declare global {
  namespace Express {
    interface User {
      id: string;
      email: string;
      role: 'STUDENT' | 'SELLER' | 'BUYER' | 'ADMIN' | 'SUPER_ADMIN';
      universityId?: string;
      isVerified: boolean;
    }

    interface Request {
      user?: User;
    }
  }
}
