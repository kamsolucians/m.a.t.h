import { create } from 'zustand';
import { AuthState, User } from '../types/auth';
import { auth } from '../lib/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile as firebaseUpdateProfile
} from 'firebase/auth';

const API_URL = import.meta.env.VITE_API_URL || 'https://backend.youware.com/api';

interface AuthStore extends AuthState {
  pendingUser: User | null;
  checkAuth: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  fetchUsers: () => Promise<void>;
  createUser: (user: Partial<User>) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  resetPassword: (id: string) => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  users: [],
  isAuthenticated: false,
  pendingUser: null,

  checkAuth: async () => {
    if (!auth) {
      console.warn('Auth not initialized');
      set({ user: null, isAuthenticated: false });
      return;
    }
    return new Promise((resolve) => {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          try {
            // Sync with backend to get role and profile
            const res = await fetch(`${API_URL}/users/me`, {
              headers: {
                'X-User-ID': firebaseUser.uid
              }
            });
            
            let backendUser = null;
            if (res.ok) {
              backendUser = await res.json();
            }

            const user: User = {
              id: firebaseUser.uid,
              name: backendUser?.name || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
              email: firebaseUser.email || '',
              role: backendUser?.role || 'client',
              avatar: backendUser?.avatar || firebaseUser.photoURL || undefined,
              is2FAEnabled: !!backendUser?.is2FAEnabled, // Backend maps snake_case usually, but let's check response
              phoneNumber: backendUser?.phone_number || firebaseUser.phoneNumber || undefined,
              location: backendUser?.location || undefined
            };
            set({ user, isAuthenticated: true });
          } catch (e) {
            console.error('Backend sync failed:', e);
            // Fallback
            const user: User = {
              id: firebaseUser.uid,
              name: firebaseUser.displayName || 'User',
              email: firebaseUser.email || '',
              role: 'client',
              avatar: firebaseUser.photoURL || undefined,
              is2FAEnabled: false,
            };
            set({ user, isAuthenticated: true });
          }
        } else {
          set({ user: null, isAuthenticated: false });
        }
        resolve();
      });
    });
  },

  login: async (email, password) => {
    try {
      if (!auth) throw new Error('Auth not initialized');
      if (!password) throw new Error('Password required');
      await signInWithEmailAndPassword(auth, email, password);
      return true;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    }
  },

  verify2FA: async (code) => {
    return true; 
  },

  logout: async () => {
    if (auth) {
      await signOut(auth);
    }
    set({ user: null, isAuthenticated: false, pendingUser: null });
  },

  register: async (newUser, password) => {
    try {
      if (!auth) throw new Error('Auth not initialized');
      if (!password) throw new Error('Password required');
      const userCredential = await createUserWithEmailAndPassword(auth, newUser.email, password);
      await firebaseUpdateProfile(userCredential.user, {
        displayName: newUser.name,
        photoURL: newUser.avatar
      });
      
      // Sync to backend immediately
      try {
        await fetch(`${API_URL}/users/me`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-User-ID': userCredential.user.uid
          },
          body: JSON.stringify({
            name: newUser.name,
            email: newUser.email,
            phone_number: newUser.phoneNumber,
            location: newUser.location,
            avatar: newUser.avatar
          })
        });
      } catch (e) {
        console.error('Backend sync failed during registration:', e);
      }
      
      // State update will happen via onAuthStateChanged
      return true;
    } catch (e) {
      console.error('Registration failed:', e);
      return false;
    }
  },

  updateProfile: async (data) => {
    const currentUser = auth?.currentUser;
    if (currentUser) {
      try {
        await firebaseUpdateProfile(currentUser, {
          displayName: data.name,
          photoURL: data.avatar
        });
        
        // Sync to backend
        await fetch(`${API_URL}/users/me`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-User-ID': currentUser.uid
          },
          body: JSON.stringify({
            name: data.name,
            email: currentUser.email,
            phone_number: data.phoneNumber,
            location: data.location,
            avatar: data.avatar
          })
        });

        set((state) => ({
          user: state.user ? { ...state.user, ...data } : null
        }));
      } catch (e) {
        console.error(e);
      }
    }
  },

  fetchUsers: async () => {
    try {
      // We need to pass the current user ID to authorize admin requests
      const currentUser = get().user;
      if (!currentUser) return;

      const res = await fetch(`${API_URL}/admin/users`, {
        headers: {
          'X-User-ID': currentUser.id
        }
      });
      if (res.ok) {
        const data = await res.json();
        set({ users: data });
      }
    } catch (e) {
      console.error(e);
    }
  },

  createUser: async (newUser) => {
    try {
      const currentUser = get().user;
      if (!currentUser) return;

      const res = await fetch(`${API_URL}/admin/users`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-User-ID': currentUser.id
        },
        body: JSON.stringify(newUser)
      });
      if (res.ok) {
        const data = await res.json();
        set((state) => ({ users: [data, ...state.users] }));
      }
    } catch (e) {
      console.error(e);
    }
  },

  resetPassword: async (userId) => {
    console.log(`Password reset for user ${userId}`);
  },

  deleteUser: async (userId) => {
    try {
      const currentUser = get().user;
      if (!currentUser) return;

      await fetch(`${API_URL}/admin/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'X-User-ID': currentUser.id
        }
      });
      set((state) => ({
        users: state.users.filter((u) => u.id !== userId),
      }));
    } catch (e) {
      console.error(e);
    }
  },
}));
