export type RequestStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

export type RequestPriority = 'low' | 'medium' | 'high' | 'critical';

export interface Technician {
  id: string;
  name: string;
  avatar?: string;
  specialty: string;
  phoneNumber?: string; // Added for direct chat
}

export interface MediaItem {
  url: string;
  status?: 'pending' | 'processing' | 'completed' | 'failed';
  transcodedUrl?: string;
}

export interface MaintenanceRequest {
  id: string;
  userId: string; // ID of the user who created the request
  title: string;
  description: string;
  location: string;
  requestorName: string;
  contactPhone: string;
  contactEmail: string;
  preferredServiceTime: string;
  priority: RequestPriority;
  status: RequestStatus;
  images: string[];
  videos: (string | MediaItem)[];
  technicianId?: string;
  createdAt: string;
  updatedAt: string;
  
  // Scheduling
  proposedServiceTime?: string;
  isTimeConfirmed: boolean;
  
  // Completion
  clientSignOff: boolean;
  completionNotes?: string;
  technicianNotes?: string;
}

export interface Reminder {
  id: string;
  technicianId: string;
  requestId?: string;
  title: string;
  dueAt: string;
  isCompleted: boolean;
  createdAt: string;
}
