import React from 'react';
import { MaintenanceRequest, RequestStatus } from '../../types';
import { RequestCard } from './RequestCard';
import { useRequestStore } from '../../store/useRequestStore';
import { useTranslation } from 'react-i18next';

interface BoardViewProps {
  requests: MaintenanceRequest[];
}

export function BoardView({ requests }: BoardViewProps) {
  const { technicians } = useRequestStore();
  const { t } = useTranslation();

  const getTechnician = (id?: string) => technicians.find((t) => t.id === id);

  const columns: { status: RequestStatus; title: string; color: string }[] = [
    { status: 'pending', title: 'status.pending', color: 'bg-yellow-50 border-yellow-200 text-yellow-700 dark:bg-yellow-900/20 dark:border-yellow-800 dark:text-yellow-400' },
    { status: 'in_progress', title: 'status.in_progress', color: 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-400' },
    { status: 'completed', title: 'status.completed', color: 'bg-green-50 border-green-200 text-green-700 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400' },
    { status: 'cancelled', title: 'Cancelled', color: 'bg-slate-50 border-slate-200 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400' },
  ];

  return (
    <div className="flex h-full gap-6 overflow-x-auto pb-4 snap-x">
      {columns.map((column) => {
        const columnRequests = requests.filter((r) => r.status === column.status);
        
        return (
          <div key={column.status} className="flex h-full min-w-[320px] flex-1 flex-col rounded-2xl bg-slate-50/50 p-4 border border-slate-200/60 dark:bg-slate-800/50 dark:border-slate-700/60 snap-center">
            <div className={`mb-4 flex items-center justify-between rounded-xl border px-4 py-3 ${column.color}`}>
              <h3 className="font-semibold uppercase tracking-wide text-sm">
                {column.status === 'cancelled' ? column.title : t(column.title)}
              </h3>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/50 text-xs font-bold shadow-sm dark:bg-black/20">
                {columnRequests.length}
              </span>
            </div>
            
            <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
              {columnRequests.map((request) => (
                <RequestCard
                  key={request.id}
                  request={request}
                  technician={getTechnician(request.technicianId)}
                />
              ))}
              
              {columnRequests.length === 0 && (
                <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-slate-200 text-slate-400 dark:border-slate-700">
                  <span className="text-sm">No requests</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
