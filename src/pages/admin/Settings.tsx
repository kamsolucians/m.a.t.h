import React from 'react';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useAuthStore } from '../../store/useAuthStore';
import { Button } from '../../components/ui/Button';
import { Save, Phone, Mail, Building } from 'lucide-react';

export function Settings() {
  const { user } = useAuthStore();
  const { whatsappNumber, supportEmail, companyName, updateSettings } = useSettingsStore();
  
  const [formData, setFormData] = React.useState({
    whatsappNumber,
    supportEmail,
    companyName,
  });

  const [isSaved, setIsSaved] = React.useState(false);

  if (user?.role !== 'admin') {
    return <div className="text-center py-10">Access Denied</div>;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">System Settings</h1>

      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              <Building className="mr-2 inline h-4 w-4" />
              Company Name
            </label>
            <input
              type="text"
              className="w-full rounded-md border border-gray-300 p-2 focus:border-blue-500 focus:outline-none"
              value={formData.companyName}
              onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              <Phone className="mr-2 inline h-4 w-4" />
              WhatsApp Business Number
            </label>
            <p className="mb-2 text-xs text-gray-500">
              Enter the number in international format without '+' (e.g., 15551234567).
              This will be used for the "Click to Chat" integration.
            </p>
            <input
              type="text"
              className="w-full rounded-md border border-gray-300 p-2 focus:border-blue-500 focus:outline-none"
              value={formData.whatsappNumber}
              onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              <Mail className="mr-2 inline h-4 w-4" />
              Support Email
            </label>
            <input
              type="email"
              className="w-full rounded-md border border-gray-300 p-2 focus:border-blue-500 focus:outline-none"
              value={formData.supportEmail}
              onChange={(e) => setFormData({ ...formData, supportEmail: e.target.value })}
            />
          </div>

          <div className="flex items-center justify-end gap-4 pt-4">
            {isSaved && <span className="text-sm text-green-600">Settings saved!</span>}
            <Button type="submit">
              <Save className="mr-2 h-4 w-4" />
              Save Settings
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
