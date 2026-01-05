import React, { useRef, useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { RotateCw, Image as ImageIcon, Save, X } from 'lucide-react';

interface ImageEditorProps {
  file: File;
  onSave: (file: File) => void;
  onCancel: () => void;
}

export function ImageEditor({ file, onSave, onCancel }: ImageEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rotation, setRotation] = useState(0);
  const [grayscale, setGrayscale] = useState(false);
  const [image, setImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => setImage(img);
    return () => URL.revokeObjectURL(img.src);
  }, [file]);

  useEffect(() => {
    if (image && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Calculate canvas size based on rotation
      if (rotation % 180 === 90) {
        canvas.width = image.height;
        canvas.height = image.width;
      } else {
        canvas.width = image.width;
        canvas.height = image.height;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.drawImage(image, -image.width / 2, -image.height / 2);
      ctx.restore();

      if (grayscale) {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
          const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
          data[i] = avg;
          data[i + 1] = avg;
          data[i + 2] = avg;
        }
        ctx.putImageData(imageData, 0, 0);
      }
    }
  }, [image, rotation, grayscale]);

  const handleSave = () => {
    if (canvasRef.current) {
      canvasRef.current.toBlob((blob) => {
        if (blob) {
          const newFile = new File([blob], file.name, { type: file.type });
          onSave(newFile);
        }
      }, file.type);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-3xl rounded-lg bg-white p-4">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">Edit Image</h3>
          <button onClick={onCancel}><X className="h-6 w-6" /></button>
        </div>
        
        <div className="mb-4 flex justify-center overflow-auto bg-gray-100 p-4 rounded-lg" style={{ maxHeight: '60vh' }}>
          <canvas ref={canvasRef} className="max-w-full" />
        </div>

        <div className="flex justify-between">
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setRotation(r => (r + 90) % 360)}>
              <RotateCw className="mr-2 h-4 w-4" /> Rotate
            </Button>
            <Button variant="outline" onClick={() => setGrayscale(!grayscale)}>
              <ImageIcon className="mr-2 h-4 w-4" /> {grayscale ? 'Color' : 'B&W'}
            </Button>
          </div>
          <Button onClick={handleSave}>
            <Save className="mr-2 h-4 w-4" /> Save Changes
          </Button>
        </div>
      </div>
    </div>
  );
}
