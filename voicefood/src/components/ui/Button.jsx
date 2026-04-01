import React from 'react';
import { cn } from '../../utils/cn';

export const Button = React.forwardRef(({ 
  className, 
  variant = 'primary', 
  size = 'md', 
  loading = false, 
  icon: Icon,
  children, 
  ...props 
}, ref) => {
  const variants = {
    primary: 'bg-primary text-white shadow-lg shadow-orange-200 hover:bg-[#e64a00]',
    secondary: 'bg-secondary text-white shadow-lg shadow-gray-200 hover:bg-black',
    ghost: 'bg-transparent text-secondary hover:bg-gray-100',
    outline: 'bg-transparent border-2 border-gray-100 text-secondary hover:border-primary hover:text-primary',
  };

  const sizes = {
    sm: 'px-4 py-2 text-xs',
    md: 'px-6 py-4 text-sm',
    lg: 'px-8 py-5 text-base',
  };

  return (
    <button
      ref={ref}
      disabled={loading || props.disabled}
      className={cn(
        'font-black rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : Icon && <Icon className="w-5 h-5" />}
      {children}
    </button>
  );
});

Button.displayName = 'Button';
