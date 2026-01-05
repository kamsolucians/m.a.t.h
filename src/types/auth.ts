export type UserRole = 'client' | 'technician' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  is2FAEnabled: boolean;
  phoneNumber?: string;
  location?: string;
}

export interface AuthState {
  user: User | null;
  users: User[];
  isAuthenticated: boolean;
  login: (email: string, password?: string) => Promise<boolean>; // Updated to Promise and password
  verify2FA: (code: string) => Promise<boolean>; // Updated to Promise
  logout: () => Promise<void>; // Updated to Promise
  register: (user: Omit<User, 'id' | 'role' | 'is2FAEnabled'>, password?: string) => Promise<boolean>; // Updated
  createUser: (user: Omit<User, 'id'>) => Promise<void>;
  resetPassword: (userId: string) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
}
