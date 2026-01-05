import React from 'react';
import { useRequestStore } from '../../store/useRequestStore';
import { Button } from '../ui/Button';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface AssignTechnicianModalProps {
  requestId: string;
  onClose: () => void;
}

export function AssignTechnicianModal({ requestId, onClose }: AssignTechnicianModalProps) {
  const { technicians, assignTechnician } = useRequestStore();
  const [selectedTech, setSelectedTech] = React.useState('');
  const { t } = useTranslation();

  const handleAssign = () => {
    if (selectedTech) {
      assignTechnician(requestId, selectedTech);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">{t('request.assign')} {t('request.technician')}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <div className="mb-6">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            {t('request.technician')}
          </label>
          <select
            className="w-full rounded-md border border-gray-300 p-2 focus:border-blue-500 focus:outline-none"
            value={selectedTech}
            onChange={(e) => setSelectedTech(e.target.value)}
          >
            <option value="">Select a technician</option>
            {technicians.map((tech) => (
              <option key={tech.id} value={tech.id}>
                {tech.name} - {tech.specialty}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            {t('actions.cancel')}
          </Button>
          <Button onClick={handleAssign} disabled={!selectedTech}>
            {t('actions.save')}
          </Button>
        </div>
      </div>
    </div>
  );
}
