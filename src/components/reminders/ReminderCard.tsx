import React from 'react';
import { Reminder } from '../../types';
import { format } from 'date-fns';
import { Bell, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { Button } from '../ui/Button';

interface ReminderCardProps {
  reminder: Reminder;
  onComplete: (id: string) => void;
  onSnooze: (id: string) => void;
}

export function ReminderCard({ reminder, onComplete, onSnooze }: ReminderCardProps) {
  const isOverdue = new Date(reminder.dueAt) < new Date() && !reminder.isCompleted;

  return (
    <div className={`flex items-start gap-4 rounded-xl border p-4 transition-all ${
      reminder.isCompleted 
        ? 'bg-slate-50 border-slate-100 opacity-60 dark:bg-slate-800/50 dark:border-slate-700' 
        : 'bg-white border-slate-200 shadow-sm hover:shadow-md dark:bg-slate-800 dark:border-slate-700'
    }`}>
      <div className={`mt-1 rounded-full p-2 ${
        reminder.isCompleted 
          ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400' 
          : isOverdue 
            ? 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400' 
            : 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
      }`}>
        {reminder.isCompleted ? <CheckCircle className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
      </div>
      
      <div className="flex-1">
        <div className="flex items-start justify-between">
          <h4 className={`font-medium ${reminder.isCompleted ? 'text-slate-500 line-through dark:text-slate-500' : 'text-slate-900 dark:text-white'}`}>
            {reminder.title}
          </h4>
          {isOverdue && !reminder.isCompleted && (
            <span className="flex items-center text-xs font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded-full dark:bg-red-900/20 dark:text-red-400">
              <AlertCircle className="mr-1 h-3 w-3" />
              Overdue
            </span>
          )}
        </div>
        
        <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Clock className="h-3 w-3" />
          <span>{format(new Date(reminder.dueAt), 'MMM d, h:mm a')}</span>
          {reminder.requestId && (
            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] dark:bg-slate-700">
              #{reminder.requestId}
            </span>
          )}
        </div>

        {!reminder.isCompleted && (
          <div className="mt-3 flex gap-2">
            <Button size="sm" variant="outline" onClick={() => onSnooze(reminder.id)} className="h-7 text-xs">
              Snooze
            </Button>
            <Button size="sm" onClick={() => onComplete(reminder.id)} className="h-7 text-xs">
              Mark Done
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
