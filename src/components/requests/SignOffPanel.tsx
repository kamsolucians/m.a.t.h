import React from 'react';
import { MaintenanceRequest } from '../../types';
import { useRequestStore } from '../../store/useRequestStore';
import { Button } from '../ui/Button';
import { useTranslation } from 'react-i18next';
import { ClipboardCheck, CheckCircle } from 'lucide-react';

interface SignOffPanelProps {
  request: MaintenanceRequest;
}

export function SignOffPanel({ request }: SignOffPanelProps) {
  const { t } = useTranslation();
  const { signOffRequest } = useRequestStore();
  const [notes, setNotes] = React.useState('');

  const handleSignOff = () => {
    signOffRequest(request.id, notes);
  };

  if (request.status !== 'completed' && request.status !== 'in_progress') {
    return null;
  }

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
        <ClipboardCheck className="h-5 w-5 text-blue-600" />
        {t('request.sign_off')}
      </h3>

      {request.clientSignOff ? (
        <div className="flex items-center gap-3 rounded-md bg-green-50 p-4 text-green-700">
          <CheckCircle className="h-6 w-6" />
          <div>
            <p className="font-bold">{t('request.signed_off')}</p>
            {request.completionNotes && (
              <p className="mt-1 text-sm text-green-600">"{request.completionNotes}"</p>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Please review the work and sign off to complete this request.
          </p>
          
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              {t('request.completion_notes')} (Optional)
            </label>
            <textarea
              className="w-full rounded-md border border-gray-300 p-2 focus:border-blue-500 focus:outline-none"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any feedback on the service..."
            />
          </div>

          <div className="flex justify-end">
            <Button onClick={handleSignOff} className="bg-green-600 hover:bg-green-700">
              {t('actions.sign_off')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
