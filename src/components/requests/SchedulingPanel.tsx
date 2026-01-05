import React from 'react';
import { MaintenanceRequest } from '../../types';
import { useRequestStore } from '../../store/useRequestStore';
import { Button } from '../ui/Button';
import { useTranslation } from 'react-i18next';
import { Calendar, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

interface SchedulingPanelProps {
  request: MaintenanceRequest;
}

export function SchedulingPanel({ request }: SchedulingPanelProps) {
  const { t } = useTranslation();
  const { proposeTime, confirmTime } = useRequestStore();
  const [newTime, setNewTime] = React.useState('');
  const [isProposing, setIsProposing] = React.useState(false);

  const handlePropose = () => {
    if (newTime) {
      proposeTime(request.id, new Date(newTime).toISOString());
      setIsProposing(false);
      setNewTime('');
    }
  };

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
        <Calendar className="h-5 w-5 text-blue-600" />
        {t('request.scheduling')}
      </h3>

      <div className="space-y-4">
        {/* Current Schedule Status */}
        <div className="flex items-start gap-3 rounded-md bg-gray-50 p-4">
          {request.isTimeConfirmed ? (
            <CheckCircle className="mt-0.5 h-5 w-5 text-green-500" />
          ) : (
            <AlertCircle className="mt-0.5 h-5 w-5 text-yellow-500" />
          )}
          <div>
            <p className="font-medium text-gray-900">
              {request.isTimeConfirmed ? t('request.time_confirmed') : t('request.time_pending')}
            </p>
            <p className="text-sm text-gray-600">
              {request.proposedServiceTime 
                ? `${t('request.proposed_time')}: ${format(new Date(request.proposedServiceTime), 'PP p')}`
                : `${t('request.preferred_time')}: ${format(new Date(request.preferredServiceTime), 'PP p')}`
              }
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-4 border-t pt-4 sm:flex-row sm:justify-between">
          {/* Technician View: Propose Time */}
          <div className="flex-1">
            <h4 className="mb-2 text-xs font-semibold uppercase text-gray-500">Team Member Actions</h4>
            {!isProposing ? (
              <Button variant="outline" size="sm" onClick={() => setIsProposing(true)}>
                {t('actions.propose_time')}
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="datetime-local"
                  className="rounded-md border border-gray-300 p-1 text-sm"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                />
                <Button size="sm" onClick={handlePropose} disabled={!newTime}>
                  Save
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setIsProposing(false)}>
                  Cancel
                </Button>
              </div>
            )}
          </div>

          {/* Client View: Confirm Time */}
          <div className="flex-1 sm:text-right">
            <h4 className="mb-2 text-xs font-semibold uppercase text-gray-500">Client Actions</h4>
            {!request.isTimeConfirmed && (
              <Button 
                size="sm" 
                className="bg-green-600 hover:bg-green-700"
                onClick={() => confirmTime(request.id)}
              >
                {t('actions.confirm_time')}
              </Button>
            )}
            {request.isTimeConfirmed && (
              <span className="text-sm text-green-600 font-medium">
                {t('request.time_confirmed')}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
