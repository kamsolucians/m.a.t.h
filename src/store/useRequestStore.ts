import { create } from 'zustand';
import { MaintenanceRequest, Technician, RequestStatus } from '../types';

const API_URL = 'https://backend.youware.com/api';

interface RequestFilters {
  search?: string;
  status?: string;
  priority?: string;
  startDate?: string;
  endDate?: string;
}

interface RequestStore {
  requests: MaintenanceRequest[];
  technicians: Technician[];
  isLoading: boolean;
  error: string | null;
  fetchRequests: (filters?: RequestFilters) => Promise<void>;
  fetchRequest: (id: string) => Promise<void>;
  fetchTechnicians: () => Promise<void>;
  addRequest: (request: Omit<MaintenanceRequest, 'id' | 'createdAt' | 'updatedAt' | 'isTimeConfirmed' | 'clientSignOff'>) => Promise<void>;
  updateStatus: (id: string, status: RequestStatus) => Promise<void>;
  assignTechnician: (requestId: string, technicianId: string) => Promise<void>;
  proposeTime: (requestId: string, time: string) => Promise<void>;
  confirmTime: (requestId: string) => Promise<void>;
  signOffRequest: (requestId: string, notes?: string) => Promise<void>;
  updateTechnicianNotes: (id: string, notes: string) => Promise<void>;
}

export const useRequestStore = create<RequestStore>((set, get) => ({
  requests: [],
  technicians: [],
  isLoading: false,
  error: null,

  fetchRequests: async (filters) => {
    set({ isLoading: true });
    try {
      const params = new URLSearchParams();
      if (filters) {
        if (filters.search) params.append('search', filters.search);
        if (filters.status) params.append('status', filters.status);
        if (filters.priority) params.append('priority', filters.priority);
        if (filters.startDate) params.append('startDate', filters.startDate);
        if (filters.endDate) params.append('endDate', filters.endDate);
      }

      const res = await fetch(`${API_URL}/requests?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        set({ requests: data, isLoading: false });
      } else {
        set({ error: 'Failed to fetch requests', isLoading: false });
      }
    } catch (e) {
      set({ error: 'Failed to fetch requests', isLoading: false });
    }
  },

  fetchRequest: async (id: string) => {
    try {
      const res = await fetch(`${API_URL}/requests/${id}`);
      if (res.ok) {
        const data = await res.json();
        set((state) => ({
          requests: state.requests.some(r => r.id === id) 
            ? state.requests.map(r => r.id === id ? data : r)
            : [...state.requests, data]
        }));
      }
    } catch (e) {
      console.error(e);
    }
  },

  fetchTechnicians: async () => {
    try {
      const res = await fetch(`${API_URL}/technicians`);
      if (res.ok) {
        const data = await res.json();
        set({ technicians: data });
      }
    } catch (e) {
      console.error(e);
    }
  },

  addRequest: async (newRequest) => {
    try {
      const res = await fetch(`${API_URL}/requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRequest)
      });
      if (res.ok) {
        const data = await res.json();
        set((state) => ({ requests: [data, ...state.requests] }));
      }
    } catch (e) {
      console.error(e);
    }
  },

  updateStatus: async (id, status) => {
    // Optimistic update
    set((state) => ({
      requests: state.requests.map((req) =>
        req.id === id ? { ...req, status } : req
      ),
    }));
    
    try {
      await fetch(`${API_URL}/requests/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
    } catch (e) {
      console.error(e);
      // Revert if failed? For now, assume success.
    }
  },

  assignTechnician: async (requestId, technicianId) => {
    set((state) => ({
      requests: state.requests.map((req) =>
        req.id === requestId
          ? { ...req, technicianId, status: req.status === 'pending' ? 'in_progress' : req.status }
          : req
      ),
    }));

    try {
      await fetch(`${API_URL}/requests/${requestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ technicianId })
      });
    } catch (e) {
      console.error(e);
    }
  },

  proposeTime: async (requestId, time) => {
    set((state) => ({
      requests: state.requests.map((req) =>
        req.id === requestId
          ? { ...req, proposedServiceTime: time, isTimeConfirmed: false }
          : req
      ),
    }));

    try {
      await fetch(`${API_URL}/requests/${requestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ proposedServiceTime: time })
      });
    } catch (e) {
      console.error(e);
    }
  },

  confirmTime: async (requestId) => {
    set((state) => ({
      requests: state.requests.map((req) =>
        req.id === requestId
          ? { ...req, isTimeConfirmed: true }
          : req
      ),
    }));

    try {
      await fetch(`${API_URL}/requests/${requestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isTimeConfirmed: true })
      });
    } catch (e) {
      console.error(e);
    }
  },

  signOffRequest: async (requestId, notes) => {
    set((state) => ({
      requests: state.requests.map((req) =>
        req.id === requestId
          ? { ...req, clientSignOff: true, completionNotes: notes, status: 'completed' }
          : req
      ),
    }));

    try {
      await fetch(`${API_URL}/requests/${requestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientSignOff: true, completionNotes: notes, status: 'completed' })
      });
    } catch (e) {
      console.error(e);
    }
  },

  updateTechnicianNotes: async (id, notes) => {
    set((state) => ({
      requests: state.requests.map((req) =>
        req.id === id ? { ...req, technicianNotes: notes } : req
      ),
    }));
    
    try {
      await fetch(`${API_URL}/requests/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ technicianNotes: notes })
      });
    } catch (e) {
      console.error(e);
    }
  },
}));
