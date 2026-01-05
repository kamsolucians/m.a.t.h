import React from 'react';
import { MaintenanceRequest, Technician } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Calendar, MapPin, User, Image as ImageIcon, Clock, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { AssignTechnicianModal } from './AssignTechnicianModal';
import { useNavigate } from 'react-router-dom';

interface RequestCardProps {
  request: MaintenanceRequest;
  technician?: Technician;
}

export function RequestCard({ request, technician }: RequestCardProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isAssignModalOpen, setIsAssignModalOpen] = React.useState(false);

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'in_progress': return 'default';
      case 'completed': return 'success';
      case 'cancelled': return 'destructive';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-100';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-100';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-100';
      case 'low': return 'text-green-600 bg-green-50 border-green-100';
      default: return 'text-slate-600 bg-slate-50 border-slate-100';
    }
  };

  return (
    <div className="group relative flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1 dark:bg-slate-800 dark:border-slate-700">
      <div className="mb-4 flex items-start justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant={getStatusVariant(request.status)} className="rounded-md px-2 py-0.5 text-xs font-medium uppercase tracking-wide">
              {t(`status.${request.status}`)}
            </Badge>
            <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${getPriorityColor(request.priority)}`}>
              {t(`priority.${request.priority}`)}
            </span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white line-clamp-1" title={request.title}>
            {request.title}
          </h3>
        </div>
        <span className="text-xs font-mono text-slate-400 bg-slate-50 px-2 py-1 rounded dark:bg-slate-700 dark:text-slate-500">
          #{request.id.slice(0, 8)}
        </span>
      </div>

      <p className="mb-6 line-clamp-2 text-sm text-slate-600 dark:text-slate-300 flex-grow">
        {request.description}
      </p>

      <div className="mb-6 space-y-3 text-sm">
        <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500">
            <User className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs text-slate-400">Requestor</p>
            <p className="font-medium text-slate-900 dark:text-white">{request.requestorName}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500">
            <MapPin className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-slate-400">Location</p>
            <p className="font-medium text-slate-900 dark:text-white truncate">{request.location}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500">
            <Calendar className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs text-slate-400">Preferred Time</p>
            <p className="font-medium text-slate-900 dark:text-white">{format(new Date(request.preferredServiceTime), 'MMM d, h:mm a')}</p>
          </div>
        </div>

        {technician && (
          <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-700">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400">
              <User className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Assigned Technician</p>
              <p className="font-medium text-slate-900 dark:text-white">{technician.name}</p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-auto flex items-center gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
        <Button 
          variant="outline" 
          className="flex-1 justify-between group/btn hover:border-blue-200 hover:bg-blue-50 dark:hover:bg-slate-700 dark:hover:border-slate-600" 
          onClick={() => navigate(`/requests/${request.id}`)}
        >
          <span>Details</span>
          <ChevronRight className="h-4 w-4 text-slate-400 transition-transform group-hover/btn:translate-x-1 group-hover/btn:text-blue-500" />
        </Button>
        
        {!technician && request.status !== 'completed' && request.status !== 'cancelled' && (
          <Button onClick={() => setIsAssignModalOpen(true)} className="px-6">
            {t('request.assign')}
          </Button>
        )}
      </div>

      {isAssignModalOpen && (
        <AssignTechnicianModal
          requestId={request.id}
          onClose={() => setIsAssignModalOpen(false)}
        />
      )}
    </div>
  );
}
