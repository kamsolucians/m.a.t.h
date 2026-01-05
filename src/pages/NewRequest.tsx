import React from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useRequestStore } from '../store/useRequestStore';
import { useAuthStore } from '../store/useAuthStore';
import { Button } from '../components/ui/Button';
import { RequestPriority } from '../types';
import { Upload, X, Loader2, CheckCircle, AlertCircle, Edit2, FileVideo, Image as ImageIcon } from 'lucide-react';
import imageCompression from 'browser-image-compression';
import { ImageEditor } from '../components/image-editor/ImageEditor';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];

interface NewRequestForm {
  requestorName: string;
  contactPhone: string;
  contactEmail: string;
  title: string;
  description: string;
  location: string;
  preferredServiceTime: string;
  priority: RequestPriority;
  images: FileList;
  videos: FileList;
}

interface FileStatus {
  name: string;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
}

export function NewRequest() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const addRequest = useRequestStore((state) => state.addRequest);
  const { register, handleSubmit, watch, setValue, formState: { errors, isValid } } = useForm<NewRequestForm>({
    mode: 'onChange',
    defaultValues: {
      requestorName: user?.name || '',
      contactEmail: user?.email || '',
      contactPhone: user?.phoneNumber || '',
      location: user?.location || '',
    }
  });
  const [imagePreviews, setImagePreviews] = React.useState<string[]>([]);
  const [videoPreviews, setVideoPreviews] = React.useState<string[]>([]);
  const [isUploading, setIsUploading] = React.useState(false);
  const [fileStatuses, setFileStatuses] = React.useState<FileStatus[]>([]);
  const [isDraggingImages, setIsDraggingImages] = React.useState(false);
  const [isDraggingVideos, setIsDraggingVideos] = React.useState(false);
  const [isCompressing, setIsCompressing] = React.useState(false);
  const [editingFile, setEditingFile] = React.useState<{ file: File, index: number } | null>(null);

  const watchedImages = watch('images');
  const watchedVideos = watch('videos');

  React.useEffect(() => {
    if (watchedImages && watchedImages.length > 0) {
      const urls = Array.from(watchedImages).map(file => URL.createObjectURL(file));
      setImagePreviews(urls);
      return () => urls.forEach(url => URL.revokeObjectURL(url));
    } else {
      setImagePreviews([]);
    }
  }, [watchedImages]);

  React.useEffect(() => {
    if (watchedVideos && watchedVideos.length > 0) {
      const urls = Array.from(watchedVideos).map(file => URL.createObjectURL(file));
      setVideoPreviews(urls);
      return () => urls.forEach(url => URL.revokeObjectURL(url));
    } else {
      setVideoPreviews([]);
    }
  }, [watchedVideos]);

  const compressImage = async (file: File): Promise<File> => {
    const options = {
      maxSizeMB: 1,
      maxWidthOrHeight: 1920,
      useWebWorker: true,
    };
    try {
      return await imageCompression(file, options);
    } catch (error) {
      console.error('Image compression failed:', error);
      return file;
    }
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setIsCompressing(true);
      try {
        const files = Array.from(e.target.files);
        const compressedFiles = await Promise.all(files.map(compressImage));
        
        const dt = new DataTransfer();
        compressedFiles.forEach(file => dt.items.add(file));
        
        setValue('images', dt.files, { shouldValidate: true });
      } finally {
        setIsCompressing(false);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent, type: 'images' | 'videos') => {
    e.preventDefault();
    e.stopPropagation();
    if (type === 'images') setIsDraggingImages(true);
    else setIsDraggingVideos(true);
  };

  const handleDragLeave = (e: React.DragEvent, type: 'images' | 'videos') => {
    e.preventDefault();
    e.stopPropagation();
    if (type === 'images') setIsDraggingImages(false);
    else setIsDraggingVideos(false);
  };

  const handleDrop = async (e: React.DragEvent, type: 'images' | 'videos') => {
    e.preventDefault();
    e.stopPropagation();
    if (type === 'images') setIsDraggingImages(false);
    else setIsDraggingVideos(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      if (type === 'images') {
        setIsCompressing(true);
        try {
          const files = Array.from(e.dataTransfer.files);
          const compressedFiles = await Promise.all(files.map(compressImage));
          const dt = new DataTransfer();
          compressedFiles.forEach(file => dt.items.add(file));
          setValue('images', dt.files, { shouldValidate: true });
        } finally {
          setIsCompressing(false);
        }
      } else {
        setValue(type, e.dataTransfer.files, { shouldValidate: true });
      }
    }
  };

  const validateFile = (file: File): string | null => {
    if (file.type.startsWith('image/')) {
      if (file.size > MAX_IMAGE_SIZE) return 'Image size exceeds 5MB';
    } else if (file.type.startsWith('video/')) {
      if (file.size > MAX_VIDEO_SIZE) return 'Video size exceeds 50MB';
      if (!ALLOWED_VIDEO_TYPES.includes(file.type)) return 'Invalid video format. Use MP4, WebM, or MOV.';
    }
    return null;
  };

  const uploadFiles = async (files: FileList | null): Promise<string[]> => {
    if (!files || files.length === 0) return [];
    
    const newStatuses: FileStatus[] = Array.from(files).map(f => ({ name: f.name, status: 'pending' }));
    setFileStatuses(prev => [...prev, ...newStatuses]);
    
    const uploadPromises = Array.from(files).map(async (file) => {
      setFileStatuses(prev => prev.map(s => s.name === file.name ? { ...s, status: 'uploading' } : s));

      const validationError = validateFile(file);
      if (validationError) {
        setFileStatuses(prev => prev.map(s => s.name === file.name ? { ...s, status: 'error', error: validationError } : s));
        return null;
      }

      try {
        // Get presigned URL
        const res = await fetch('https://backend.youware.com/api/upload-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filename: file.name })
        });
        
        if (!res.ok) throw new Error('Failed to get upload URL');
        
        const { url, requiredHeaders, file_path } = await res.json();
        
        // Upload to R2
        const uploadRes = await fetch(url, {
          method: 'PUT',
          headers: requiredHeaders,
          body: file
        });
        
        if (!uploadRes.ok) throw new Error('Failed to upload file');
        
        setFileStatuses(prev => prev.map(s => s.name === file.name ? { ...s, status: 'success' } : s));
        return file_path;
      } catch (error) {
        console.error('Upload failed:', error);
        setFileStatuses(prev => prev.map(s => s.name === file.name ? { ...s, status: 'error', error: 'Upload failed' } : s));
        return null;
      }
    });

    const results = await Promise.all(uploadPromises);
    return results.filter((path): path is string => path !== null);
  };

  const onSubmit = async (data: NewRequestForm) => {
    if (!user) return;
    setIsUploading(true);
    setFileStatuses([]); // Reset statuses

    try {
      // Upload files to R2
      const imageKeys = await uploadFiles(data.images);
      const videoKeys = await uploadFiles(data.videos);

      addRequest({
        userId: user.id,
        title: data.title,
        description: data.description,
        location: data.location,
        requestorName: data.requestorName,
        contactPhone: data.contactPhone,
        contactEmail: data.contactEmail,
        preferredServiceTime: new Date(data.preferredServiceTime).toISOString(),
        priority: data.priority,
        status: 'pending',
        images: imageKeys,
        videos: videoKeys,
      });

      // Simulate email notification
      alert(`Email notification sent to ${data.contactEmail} regarding new request: ${data.title}`);

      navigate('/');
    } catch (error) {
      console.error('Error submitting request:', error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{t('app.new_request')}</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">Submit a new maintenance request and we'll get on it right away.</p>
      </div>
      
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:bg-slate-800 dark:border-slate-700">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white border-b border-slate-100 pb-2 dark:border-slate-700">Contact Information</h2>
            <div className="grid gap-6 sm:grid-cols-2">
              {/* Requestor Name */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t('request.requestor')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  {...register('requestorName', { required: 'Requestor name is required' })}
                  className="w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:ring-blue-500 transition-all duration-200 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                  placeholder="Your full name"
                />
                {errors.requestorName && <p className="text-xs text-red-500">{errors.requestorName.message}</p>}
              </div>

              {/* Location */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t('request.location')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  {...register('location', { required: 'Location is required' })}
                  className="w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:ring-blue-500 transition-all duration-200 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                  placeholder="Building, Floor, Room"
                />
                {errors.location && <p className="text-xs text-red-500">{errors.location.message}</p>}
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t('request.phone')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  {...register('contactPhone', { 
                    required: 'Phone number is required',
                    pattern: {
                      value: /^[0-9+\-\s()]*$/,
                      message: 'Invalid phone number format'
                    }
                  })}
                  className="w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:ring-blue-500 transition-all duration-200 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                  placeholder="+1 234 567 8900"
                />
                {errors.contactPhone && <p className="text-xs text-red-500">{errors.contactPhone.message}</p>}
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t('request.email')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  {...register('contactEmail', { 
                    required: 'Email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email address'
                    }
                  })}
                  className="w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:ring-blue-500 transition-all duration-200 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                  placeholder="name@example.com"
                />
                {errors.contactEmail && <p className="text-xs text-red-500">{errors.contactEmail.message}</p>}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white border-b border-slate-100 pb-2 dark:border-slate-700">Request Details</h2>
            
            {/* Title */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {t('request.title_label')} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                {...register('title', { required: 'Title is required' })}
                className="w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:ring-blue-500 transition-all duration-200 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                placeholder="Brief summary of the issue"
              />
              {errors.title && <p className="text-xs text-red-500">{errors.title.message}</p>}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {t('request.description')} <span className="text-red-500">*</span>
              </label>
              <textarea
                {...register('description', { required: 'Description is required' })}
                rows={4}
                className="w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:ring-blue-500 transition-all duration-200 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                placeholder="Please describe the issue in detail..."
              />
              {errors.description && <p className="text-xs text-red-500">{errors.description.message}</p>}
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              {/* Preferred Service Time */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t('request.preferred_time')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  {...register('preferredServiceTime', { required: 'Preferred time is required' })}
                  className="w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:ring-blue-500 transition-all duration-200 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                />
                {errors.preferredServiceTime && <p className="text-xs text-red-500">{errors.preferredServiceTime.message}</p>}
              </div>

              {/* Priority */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t('request.priority_label')} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    {...register('priority', { required: 'Priority is required' })}
                    className="w-full appearance-none rounded-xl border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:ring-blue-500 transition-all duration-200 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                  >
                    <option value="low">{t('priority.low')}</option>
                    <option value="medium">{t('priority.medium')}</option>
                    <option value="high">{t('priority.high')}</option>
                    <option value="critical">{t('priority.critical')}</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                    <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                      <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" fillRule="evenodd" />
                    </svg>
                  </div>
                </div>
                {errors.priority && <p className="text-xs text-red-500">{errors.priority.message}</p>}
              </div>
            </div>
          </div>

          {/* Media Upload */}
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white border-b border-slate-100 pb-2 dark:border-slate-700">Attachments</h2>
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <ImageIcon className="h-4 w-4" /> Images <span className="text-xs font-normal text-slate-400">(Max 5MB)</span>
                </label>
                <label 
                  className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-all duration-200 ${isDraggingImages ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 dark:bg-slate-900 dark:border-slate-700 dark:hover:bg-slate-800'}`}
                  onDragOver={(e) => handleDragOver(e, 'images')}
                  onDragLeave={(e) => handleDragLeave(e, 'images')}
                  onDrop={(e) => handleDrop(e, 'images')}
                >
                  <div className="rounded-full bg-white p-3 shadow-sm mb-3 dark:bg-slate-800">
                    <Upload className="h-6 w-6 text-blue-500" />
                  </div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">Click to upload</p>
                  <p className="text-xs text-slate-500 mt-1">or drag and drop images</p>
                  {isCompressing && (
                    <span className="flex items-center justify-center gap-2 mt-2 text-xs text-blue-600">
                      <Loader2 className="h-3 w-3 animate-spin" /> Compressing...
                    </span>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleImageChange}
                    name="images"
                  />
                </label>
                {imagePreviews.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto pb-2 pt-2">
                    {imagePreviews.map((url, idx) => (
                      <div key={idx} className="relative group flex-shrink-0">
                        <img src={url} alt="Preview" className="h-20 w-20 rounded-lg object-cover ring-1 ring-slate-200" />
                        <button
                          type="button"
                          onClick={() => {
                            const file = watchedImages?.[idx];
                            if (file) setEditingFile({ file, index: idx });
                          }}
                          className="absolute inset-0 hidden group-hover:flex items-center justify-center bg-black/50 rounded-lg text-white transition-opacity"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <FileVideo className="h-4 w-4" /> Videos <span className="text-xs font-normal text-slate-400">(Max 50MB)</span>
                </label>
                <label 
                  className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-all duration-200 ${isDraggingVideos ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 dark:bg-slate-900 dark:border-slate-700 dark:hover:bg-slate-800'}`}
                  onDragOver={(e) => handleDragOver(e, 'videos')}
                  onDragLeave={(e) => handleDragLeave(e, 'videos')}
                  onDrop={(e) => handleDrop(e, 'videos')}
                >
                  <div className="rounded-full bg-white p-3 shadow-sm mb-3 dark:bg-slate-800">
                    <Upload className="h-6 w-6 text-purple-500" />
                  </div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">Click to upload</p>
                  <p className="text-xs text-slate-500 mt-1">or drag and drop videos</p>
                  <input
                    type="file"
                    accept="video/*"
                    multiple
                    className="hidden"
                    {...register('videos')}
                  />
                </label>
                {videoPreviews.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto pb-2 pt-2">
                    {videoPreviews.map((url, idx) => (
                      <video key={idx} src={url} className="h-20 w-20 rounded-lg object-cover ring-1 ring-slate-200 flex-shrink-0" />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Upload Progress UI */}
          {fileStatuses.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:bg-slate-900 dark:border-slate-700">
              <h3 className="mb-3 text-sm font-medium text-slate-900 dark:text-white">Upload Status</h3>
              <div className="space-y-2">
                {fileStatuses.map((file, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm bg-white p-2 rounded-lg border border-slate-100 dark:bg-slate-800 dark:border-slate-700">
                    <span className="truncate text-slate-600 dark:text-slate-300 max-w-[200px]">{file.name}</span>
                    <div className="flex items-center gap-2">
                      {file.status === 'pending' && <span className="text-slate-400 text-xs">Pending</span>}
                      {file.status === 'uploading' && (
                        <span className="flex items-center text-blue-600 text-xs font-medium">
                          <Loader2 className="mr-1.5 h-3 w-3 animate-spin" /> Uploading
                        </span>
                      )}
                      {file.status === 'success' && (
                        <span className="flex items-center text-green-600 text-xs font-medium">
                          <CheckCircle className="mr-1.5 h-3 w-3" /> Done
                        </span>
                      )}
                      {file.status === 'error' && (
                        <span className="flex items-center text-red-600 text-xs font-medium">
                          <AlertCircle className="mr-1.5 h-3 w-3" /> {file.error || 'Failed'}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-4 pt-6 border-t border-slate-100 dark:border-slate-700">
            <Button type="button" variant="outline" onClick={() => navigate('/')} disabled={isUploading} className="px-6">
              {t('actions.cancel')}
            </Button>
            <Button type="submit" disabled={!isValid || isUploading} className="px-8 shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30">
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                t('actions.submit')
              )}
            </Button>
          </div>
        </form>
      </div>

      {editingFile && (
        <ImageEditor
          file={editingFile.file}
          onCancel={() => setEditingFile(null)}
          onSave={(newFile) => {
            const currentFiles = Array.from(watchedImages || []);
            currentFiles[editingFile.index] = newFile;
            
            const dt = new DataTransfer();
            currentFiles.forEach(f => dt.items.add(f));
            setValue('images', dt.files, { shouldValidate: true });
            
            setEditingFile(null);
          }}
        />
      )}
    </div>
  );
}
