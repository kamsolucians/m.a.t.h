import { Reminder } from '../types';

export const mockReminders: Reminder[] = [
  {
    id: '1',
    technicianId: 'tech-1',
    requestId: 'req-1',
    title: 'Follow up with client about parts',
    dueAt: new Date(Date.now() + 3600000).toISOString(), // 1 hour from now
    isCompleted: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    technicianId: 'tech-1',
    title: 'Submit weekly report',
    dueAt: new Date(Date.now() + 86400000).toISOString(), // 24 hours from now
    isCompleted: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    technicianId: 'tech-2',
    requestId: 'req-2',
    title: 'Check inventory',
    dueAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago (overdue)
    isCompleted: false,
    createdAt: new Date().toISOString(),
  }
];
