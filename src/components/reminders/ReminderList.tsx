import React, { useState, useEffect } from 'react';
import { Reminder } from '../../types';
import { mockReminders } from '../../data/mockReminders';
import { ReminderCard } from './ReminderCard';
import { Bell } from 'lucide-react';

interface ReminderListProps {
  technicianId: string;
}

export function ReminderList({ technicianId }: ReminderListProps) {
  const [reminders, setReminders] = useState<Reminder[]>([]);

  useEffect(() => {
    // Load from local storage or use mock data
    const stored = localStorage.getItem(`reminders-${technicianId}`);
    if (stored) {
      setReminders(JSON.parse(stored));
    } else {
      // Filter mock reminders for this technician
      // If no mock reminders for this specific ID (e.g. real user ID), use generic ones for demo
      const initial = mockReminders.filter(r => r.technicianId === technicianId);
      if (initial.length === 0) {
         // Fallback to generic mock data for demo purposes if ID doesn't match
         // In real app, this would just be empty
         const demoReminders = mockReminders.map(r => ({...r, id: r.id + Math.random(), technicianId}));
         setReminders(demoReminders);
      } else {
         setReminders(initial);
      }
    }
  }, [technicianId]);

  const saveReminders = (newReminders: Reminder[]) => {
    setReminders(newReminders);
    localStorage.setItem(`reminders-${technicianId}`, JSON.stringify(newReminders));
  };

  const handleComplete = (id: string) => {
    const updated = reminders.map(r => 
      r.id === id ? { ...r, isCompleted: true } : r
    );
    saveReminders(updated);
  };

  const handleSnooze = (id: string) => {
    const updated = reminders.map(r => 
      r.id === id ? { ...r, dueAt: new Date(Date.now() + 3600000).toISOString() } : r // Snooze 1 hour
    );
    saveReminders(updated);
  };

  const activeReminders = reminders.filter(r => !r.isCompleted).sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());
  const completedReminders = reminders.filter(r => r.isCompleted).sort((a, b) => new Date(b.dueAt).getTime() - new Date(a.dueAt).getTime());

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Bell className="h-5 w-5 text-slate-500" />
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Reminders</h3>
      </div>

      <div className="space-y-4">
        {activeReminders.length === 0 && completedReminders.length === 0 && (
          <p className="text-sm text-slate-500">No reminders.</p>
        )}

        {activeReminders.map(reminder => (
          <ReminderCard 
            key={reminder.id} 
            reminder={reminder} 
            onComplete={handleComplete} 
            onSnooze={handleSnooze} 
          />
        ))}

        {completedReminders.length > 0 && (
          <div className="pt-4">
            <h4 className="mb-3 text-sm font-medium text-slate-500 uppercase tracking-wider">Completed</h4>
            <div className="space-y-4 opacity-75">
              {completedReminders.map(reminder => (
                <ReminderCard 
                  key={reminder.id} 
                  reminder={reminder} 
                  onComplete={handleComplete} 
                  onSnooze={handleSnooze} 
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
