import React, { useEffect } from 'react';
import { useRequestStore } from '../../store/useRequestStore';
import { useAuthStore } from '../../store/useAuthStore';
import { BoardView } from '../../components/requests/BoardView';
import { ReminderList } from '../../components/reminders/ReminderList';
import { useTranslation } from 'react-i18next';

export function TechnicianDashboard() {
  const { user } = useAuthStore();
  const { requests, fetchRequests } = useRequestStore();
  const { t } = useTranslation();

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const myRequests = requests.filter(r => r.technicianId === user?.id);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 h-[calc(100vh-8rem)] flex flex-col">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Technician Dashboard</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Manage your assigned jobs and track their progress.
        </p>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-0">
        <div className="lg:col-span-3 h-full min-h-0">
           <BoardView requests={myRequests} />
        </div>
        <div className="lg:col-span-1 h-full overflow-y-auto pr-2 custom-scrollbar rounded-2xl border border-slate-200 bg-white/50 p-4 dark:bg-slate-800/50 dark:border-slate-700">
           {user && <ReminderList technicianId={user.id} />}
        </div>
      </div>
    </div>
  );
}
