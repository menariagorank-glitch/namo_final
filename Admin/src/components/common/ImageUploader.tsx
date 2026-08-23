import React, { useState, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, X, Check, RefreshCw, AlertCircle } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { resolveImageUrl } from '../../utils/imageUrl';

interface ImageUploaderProps {
  label?: string;
  helperText?: string;
  value?: string;
  onChange: (url: string) => void;
  aspectRatio?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  label = 'Photo / Image',
  helperText = 'Drag & drop your photo here, or click to choose from computer (JPG, PNG, WEBP)',
  value,
  onChange,
  aspectRatio = '16/10',
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (JPG, PNG, WEBP).');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setUploadError('Image is too large. Please select a file under 15MB.');
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      const publicUrl = await adminApi.uploadImage(file);
      onChange(publicUrl);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Upload failed. Please try again.';
      setUploadError(msg);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="form-group" style={{ marginBottom: '1.25rem' }}>
      {label && <label className="form-label">{label}</label>}

      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleInputChange}
        accept="image/png, image/jpeg, image/webp, image/jpg"
        style={{ display: 'none' }}
      />

      {/* Main Upload Dropzone / Preview */}
      {value ? (
        /* Image Preview State */
        <div
          style={{
            position: 'relative',
            width: '100%',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            border: '1px solid var(--border-medium)',
            backgroundColor: '#f8fafc',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <div style={{ aspectRatio, width: '100%', position: 'relative', maxHeight: '260px' }}>
            <img
              src={resolveImageUrl(value)}
              alt="Uploaded photo"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
              }}
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80';
              }}
            />

            {/* Uploading Overlay */}
            {isUploading && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: 'rgba(15, 23, 42, 0.65)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  gap: '0.5rem',
                  backdropFilter: 'blur(3px)',
                }}
              >
                <RefreshCw size={24} className="spinner" />
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Uploading new photo...</span>
              </div>
            )}
          </div>

          {/* Bottom Action Strip */}
          <div
            style={{
              padding: '0.65rem 1rem',
              backgroundColor: '#ffffff',
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', color: 'var(--color-success)', fontWeight: 600 }}>
              <Check size={14} /> Photo Ready
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                style={{ fontSize: '0.78rem', padding: '0.3rem 0.75rem' }}
              >
                <UploadCloud size={14} /> Change Photo
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={handleRemove}
                disabled={isUploading}
                style={{ fontSize: '0.78rem', padding: '0.3rem 0.6rem' }}
                title="Remove photo"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Empty Upload Dropzone State */
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: isDragging
              ? '2px dashed var(--accent-gold)'
              : '2px dashed var(--border-medium)',
            backgroundColor: isDragging ? 'var(--accent-gold-subtle)' : '#ffffff',
            borderRadius: 'var(--radius-lg)',
            padding: '2rem 1.5rem',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.75rem',
          }}
        >
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: isDragging ? 'var(--accent-gold)' : 'var(--bg-surface-elevated)',
              color: isDragging ? '#ffffff' : 'var(--accent-gold)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            {isUploading ? (
              <RefreshCw size={22} className="spinner" />
            ) : (
              <UploadCloud size={24} />
            )}
          </div>

          <div>
            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.2rem' }}>
              {isUploading ? 'Uploading Image...' : 'Click to Choose Photo from Computer'}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              or drag &amp; drop file here (JPG, PNG, WEBP)
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: '0.25rem', pointerEvents: 'none' }}
          >
            <ImageIcon size={14} /> Browse Files
          </button>
        </div>
      )}

      {/* Error Message */}
      {uploadError && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            color: 'var(--color-danger)',
            fontSize: '0.78rem',
            marginTop: '0.4rem',
          }}
        >
          <AlertCircle size={13} />
          <span>{uploadError}</span>
        </div>
      )}

      {helperText && !uploadError && (
        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
          {helperText}
        </div>
      )}
    </div>
  );
};
