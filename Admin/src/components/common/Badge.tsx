import React from 'react';

interface BadgeProps {
  status: string;
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'gold' | 'muted';
  icon?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({ status, variant, icon }) => {
  let resolvedVariant = variant;

  if (!resolvedVariant) {
    const s = status.toLowerCase();
    if (['available', 'active', 'confirmed', 'sent'].includes(s)) resolvedVariant = 'success';
    else if (['pending', 'contacted', 'popular', 'heritage'].includes(s)) resolvedVariant = 'gold';
    else if (['booked', 'warning'].includes(s)) resolvedVariant = 'warning';
    else if (['maintenance', 'inactive', 'closed', 'failed'].includes(s)) resolvedVariant = 'danger';
    else if (['new'].includes(s)) resolvedVariant = 'info';
    else resolvedVariant = 'muted';
  }

  return (
    <span className={`badge badge-${resolvedVariant}`}>
      {icon}
      {status}
    </span>
  );
};
