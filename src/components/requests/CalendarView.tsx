import React from 'react';
import { MaintenanceRequest } from '../../types';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, addMonths, subMonths } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface CalendarViewProps {
  requests: MaintenanceRequest[];
}

export function CalendarView({ requests }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = React.useState(new Date());

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  return (
    <div className="bg-white rounded-lg shadow dark:bg-gray-800 dark:border-gray-700">
      <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          {format(currentDate, 'MMMM yyyy')}
        </h2>
        <div className="flex gap-2">
          <button onClick={prevMonth} className="p-1 hover:bg-gray-100 rounded dark:hover:bg-gray-700 dark:text-gray-300">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button onClick={nextMonth} className="p-1 hover:bg-gray-100 rounded dark:hover:bg-gray-700 dark:text-gray-300">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-7 gap-px bg-gray-200 dark:bg-gray-700 border dark:border-gray-700">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="bg-gray-50 p-2 text-center text-xs font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400">
            {day}
          </div>
        ))}
        {days.map((day, dayIdx) => {
          const dayRequests = requests.filter(r => isSameDay(new Date(r.preferredServiceTime), day));
          return (
            <div key={day.toString()} className="bg-white min-h-[100px] p-2 dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
              <div className={`text-sm font-medium ${isSameMonth(day, currentDate) ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-500'}`}>
                {format(day, 'd')}
              </div>
              <div className="mt-1 space-y-1">
                {dayRequests.map(req => (
                  <Link 
                    key={req.id} 
                    to={`/requests/${req.id}`}
                    className="block text-xs p-1 rounded bg-blue-50 text-blue-700 truncate hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 dark:hover:bg-blue-900/50"
                    title={req.title}
                  >
                    {req.title}
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
