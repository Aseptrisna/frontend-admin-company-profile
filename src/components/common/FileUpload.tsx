import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { XMarkIcon, PhotoIcon, DocumentIcon } from '@heroicons/react/24/outline';

interface FileUploadProps {
  accept?: string;
  maxSize?: number;
  onUpload: (file: File) => void;
  currentFile?: string;
  onRemove?: () => void;
  multiple?: boolean;
  disabled?: boolean;
  label?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  accept = 'image/*',
  maxSize = 50 * 1024 * 1024, // 50MB default
  onUpload,
  currentFile,
  onRemove,
  multiple = false,
  disabled = false,
  label = 'Upload File',
}) => {
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [error, setError] = useState<string>('');
  const [preview, setPreview] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    setError('');
    setUploadProgress(0);

    if (rejectedFiles.length > 0) {
      const rejection = rejectedFiles[0];
      if (rejection.errors[0]?.code === 'file-too-large') {
        setError(`File is too large. Max size is ${maxSize / (1024 * 1024)}MB`);
      } else if (rejection.errors[0]?.code === 'file-invalid-type') {
        setError('Invalid file type');
      } else {
        setError('File rejected');
      }
      return;
    }

    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      
      // Create preview for images
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else if (file.type === 'application/pdf') {
        setPreview('pdf');
      }

      // Simulate upload progress (in real scenario, this would come from API)
      let progress = 0;
      const interval = setInterval(() => {
        progress += 10;
        setUploadProgress(progress);
        if (progress >= 100) {
          clearInterval(interval);
          onUpload(file);
        }
      }, 100);
    }
  }, [maxSize, onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: accept ? { [accept]: [] } : undefined,
    maxSize,
    multiple,
    disabled,
  });

  const handleRemove = () => {
    setPreview(null);
    setUploadProgress(0);
    setError('');
    if (onRemove) {
      onRemove();
    }
  };

  const renderPreview = () => {
    const imageUrl = preview || currentFile;
    
    if (!imageUrl) return null;

    if (preview === 'pdf' || imageUrl.endsWith('.pdf')) {
      return (
        <div className="relative">
          <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center">
            <DocumentIcon className="w-16 h-16 text-gray-400" />
          </div>
          <button
            type="button"
            onClick={handleRemove}
            className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>
      );
    }

    return (
      <div className="relative">
        <img
          src={imageUrl}
          alt="Preview"
          className="w-full h-48 object-cover rounded-lg"
        />
        <button
          type="button"
          onClick={handleRemove}
          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
        >
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}

      {(preview || currentFile) ? (
        renderPreview()
      ) : (
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
            ${isDragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-gray-400'}
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            ${error ? 'border-red-500' : ''}
          `}
        >
          <input {...getInputProps()} />
          
          <PhotoIcon className="mx-auto h-12 w-12 text-gray-400" />
          
          {isDragActive ? (
            <p className="mt-2 text-sm text-primary-600">Drop the file here...</p>
          ) : (
            <>
              <p className="mt-2 text-sm text-gray-600">
                Drag & drop a file here, or click to select
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Max size: {maxSize / (1024 * 1024)}MB
              </p>
            </>
          )}
        </div>
      )}

      {uploadProgress > 0 && uploadProgress < 100 && (
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${uploadProgress}%` }}
          />
        </div>
      )}

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};
