import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useRequestStore } from '../store/useRequestStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useAuthStore } from '../store/useAuthStore';
import { SchedulingPanel } from '../components/requests/SchedulingPanel';
import { SignOffPanel } from '../components/requests/SignOffPanel';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, MapPin, User, Calendar, Clock, Phone, Mail, MessageCircle } from 'lucide-react';
import { format } from 'date-fns';

export function RequestDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { requests, technicians, fetchRequest, updateTechnicianNotes } = useRequestStore();
  const { whatsappNumber } = useSettingsStore();
  const { user } = useAuthStore();
  
  const request = requests.find((r) => r.id === id);
  const technician = technicians.find((t) => t.id === request?.technicianId);

  const [notes, setNotes] = React.useState('');
  const [isEditingNotes, setIsEditingNotes] = React.useState(false);

  React.useEffect(() => {
    if (id) {
      fetchRequest(id);
    }
  }, [id, fetchRequest]);

  React.useEffect(() => {
    if (request) {
      setNotes(request.technicianNotes || '');
    }
  }, [request]);

  if (!request) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-gray-500">Request not found</p>
      </div>
    );
  }

  const handleWhatsAppChat = () => {
    const message = `Hello, I have a question regarding request #${request.id}: ${request.title}`;
    const targetNumber = technician?.phoneNumber || whatsappNumber;
    const url = `https://wa.me/${targetNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const handleSaveNotes = async () => {
    if (request) {
      await updateTechnicianNotes(request.id, notes);
      setIsEditingNotes(false);
    }
  };

  const canEditNotes = user?.role === 'admin' || (user?.role === 'technician' && user.id === request?.technicianId);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{request.title}</h1>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>#{request.id}</span>
            <span>•</span>
            <span>{format(new Date(request.createdAt), 'PPP')}</span>
          </div>
        </div>
        <div className="ml-auto flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="hidden sm:flex text-green-600 border-green-600 hover:bg-green-50"
            onClick={handleWhatsAppChat}
          >
            <MessageCircle className="mr-2 h-4 w-4" />
            {technician ? 'Chat with Technician' : 'Chat with Support'}
          </Button>
          <Badge variant={request.status === 'completed' ? 'success' : 'default'}>
            {t(`status.${request.status}`)}
          </Badge>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Main Content */}
        <div className="space-y-6 md:col-span-2">
          {/* Details Card */}
          <div className="rounded-lg border bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Request Details</h2>
            <p className="mb-6 text-gray-600">{request.description}</p>
            
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <User className="h-4 w-4" />
                <span className="font-medium text-gray-900">{request.requestorName}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="h-4 w-4" />
                <span>{request.location}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Phone className="h-4 w-4" />
                <span>{request.contactPhone || 'N/A'}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Mail className="h-4 w-4" />
                <span>{request.contactEmail || 'N/A'}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Clock className="h-4 w-4" />
                <span>{t(`priority.${request.priority}`)} Priority</span>
              </div>
            </div>

            {/* Media */}
            {(request.images.length > 0 || request.videos.length > 0) && (
              <div className="mt-6">
                <h3 className="mb-2 text-sm font-medium text-gray-900">Attached Media</h3>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {request.images.map((url, idx) => (
                    <img key={idx} src={url} alt="Attachment" className="h-20 w-20 rounded-md object-cover" />
                  ))}
                  {request.videos.map((video, idx) => {
                    const url = typeof video === 'string' ? video : video.url;
                    const status = typeof video === 'string' ? 'completed' : video.status;
                    
                    return (
                      <div key={idx} className="relative h-20 w-20">
                        <video src={url} className="h-full w-full rounded-md object-cover" />
                        {status === 'pending' && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-md">
                            <span className="text-xs text-white">Processing</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Technician Notes */}
          {(canEditNotes || request.technicianNotes) && (
            <div className="rounded-lg border bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Technician Notes</h2>
                {canEditNotes && !isEditingNotes && (
                  <Button variant="ghost" size="sm" onClick={() => setIsEditingNotes(true)}>
                    Edit
                  </Button>
                )}
              </div>
              
              {isEditingNotes ? (
                <div className="space-y-4">
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-md border border-gray-300 p-2 focus:border-blue-500 focus:outline-none"
                    rows={4}
                    placeholder="Add internal notes about this job..."
                  />
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={() => setIsEditingNotes(false)}>Cancel</Button>
                    <Button size="sm" onClick={handleSaveNotes}>Save Notes</Button>
                  </div>
                </div>
              ) : (
                <p className="text-gray-600 whitespace-pre-wrap">
                  {request.technicianNotes || <span className="italic text-gray-400">No notes added yet.</span>}
                </p>
              )}
            </div>
          )}

          {/* Scheduling Panel */}
          <SchedulingPanel request={request} />

          {/* Sign Off Panel */}
          <SignOffPanel request={request} />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Technician Card */}
          <div className="rounded-lg border bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">{t('request.technician')}</h3>
            {technician ? (
              <div className="flex items-center gap-3">
                <img src={technician.avatar} alt={technician.name} className="h-10 w-10 rounded-full object-cover" />
                <div>
                  <p className="font-medium text-gray-900">{technician.name}</p>
                  <p className="text-sm text-gray-500">{technician.specialty}</p>
                  {technician.phoneNumber && (
                    <p className="text-xs text-gray-400 mt-1">Direct: {technician.phoneNumber}</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-500">
                <p className="italic">{t('request.unassigned')}</p>
              </div>
            )}
          </div>

          {/* Timeline/Progress (Simplified) */}
          <div className="rounded-lg border bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">{t('request.progress')}</h3>
            <div className="relative space-y-4 border-l-2 border-gray-200 pl-4">
              <div className="relative">
                <div className="absolute -left-[21px] top-1 h-3 w-3 rounded-full bg-blue-500"></div>
                <p className="text-sm font-medium text-gray-900">Request Created</p>
                <p className="text-xs text-gray-500">{format(new Date(request.createdAt), 'PP')}</p>
              </div>
              {request.technicianId && (
                <div className="relative">
                  <div className="absolute -left-[21px] top-1 h-3 w-3 rounded-full bg-blue-500"></div>
                  <p className="text-sm font-medium text-gray-900">Technician Assigned</p>
                </div>
              )}
              {request.isTimeConfirmed && (
                <div className="relative">
                  <div className="absolute -left-[21px] top-1 h-3 w-3 rounded-full bg-blue-500"></div>
                  <p className="text-sm font-medium text-gray-900">Time Confirmed</p>
                </div>
              )}
              {request.status === 'completed' && (
                <div className="relative">
                  <div className="absolute -left-[21px] top-1 h-3 w-3 rounded-full bg-green-500"></div>
                  <p className="text-sm font-medium text-gray-900">Completed</p>
                </div>
              )}
              {request.clientSignOff && (
                <div className="relative">
                  <div className="absolute -left-[21px] top-1 h-3 w-3 rounded-full bg-green-500"></div>
                  <p className="text-sm font-medium text-gray-900">Signed Off</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
