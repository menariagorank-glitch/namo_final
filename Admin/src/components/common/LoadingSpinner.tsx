import React from 'react';

interface LoadingSpinnerProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = 'Loading...',
  size = 'md',
}) => {
  const sizePx = size === 'sm' ? 18 : size === 'lg' ? 36 : 24;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2.5rem 1rem',
        gap: '0.85rem',
        color: 'var(--text-secondary)',
      }}
    >
      <div
        className="spinner"
        style={{ width: `${sizePx}px`, height: `${sizePx}px` }}
      />
      {message && <p style={{ fontSize: '0.875rem', fontWeight: 500 }}>{message}</p>}
    </div>
  );
};
