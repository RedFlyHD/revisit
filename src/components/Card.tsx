import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hover?: boolean;
}

export function Card({ children, className = '', onClick, hover = false }: CardProps) {
  const hoverClass = hover
    ? 'hover:shadow-card-hover hover:scale-[1.02] cursor-pointer'
    : '';

  return (
    <div
      onClick={onClick}
      className={`bg-white dark:bg-gray-800 rounded-card shadow-card transition-all duration-200 ease-smooth ${hoverClass} ${className}`}
    >
      {children}
    </div>
  );
}
