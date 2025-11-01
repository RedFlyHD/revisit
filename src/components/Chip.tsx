import React from 'react';

interface ChipProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'error' | 'warning';
  size?: 'sm' | 'md';
}

export function Chip({ children, variant = 'default', size = 'md' }: ChipProps) {
  const variantClasses = {
    default: 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300',
    success: 'bg-success-50 dark:bg-success-900/30 text-success-600 dark:text-success-400',
    error: 'bg-error-50 dark:bg-error-900/30 text-error-600 dark:text-error-400',
    warning: 'bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400'
  };

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm'
  };

  return (
    <span
      className={`inline-block rounded-full font-medium ${variantClasses[variant]} ${sizeClasses[size]}`}
    >
      {children}
    </span>
  );
}
