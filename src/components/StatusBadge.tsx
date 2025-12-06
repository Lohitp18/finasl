import React from 'react';
import { CheckCircle, Clock, XCircle, AlertCircle } from 'lucide-react';

interface StatusBadgeProps {
  status: 'pending' | 'approved' | 'rejected';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ 
  status, 
  className = '',
  size = 'md'
}) => {
  const configs = {
    pending: {
      icon: Clock,
      text: 'Pending',
      bgColor: 'bg-gradient-to-r from-amber-50 to-yellow-50',
      textColor: 'text-amber-700',
      borderColor: 'border-amber-200',
      iconColor: 'text-amber-600',
      shadow: 'shadow-amber-100'
    },
    approved: {
      icon: CheckCircle,
      text: 'Approved',
      bgColor: 'bg-gradient-to-r from-emerald-50 to-green-50',
      textColor: 'text-emerald-700',
      borderColor: 'border-emerald-200',
      iconColor: 'text-emerald-600',
      shadow: 'shadow-emerald-100'
    },
    rejected: {
      icon: XCircle,
      text: 'Rejected',
      bgColor: 'bg-gradient-to-r from-red-50 to-pink-50',
      textColor: 'text-red-700',
      borderColor: 'border-red-200',
      iconColor: 'text-red-600',
      shadow: 'shadow-red-100'
    }
  };

  const sizeClasses = {
    sm: 'px-2.5 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base'
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  };

  const config = configs[status];

  return (
    <span 
      className={`
        inline-flex items-center gap-2 px-3 py-1.5 text-sm font-semibold rounded-2xl border-2
        ${config.bgColor} ${config.textColor} ${config.borderColor} ${config.shadow}
        transition-all duration-300 hover:scale-105 hover:shadow-lg
        ${sizeClasses[size]} ${className}
      `}
    >
      <config.icon className={`${iconSizes[size]} ${config.iconColor}`} />
      <span className="font-medium tracking-wide">{config.text}</span>
      
      {/* Status indicator dot */}
      <div className={`
        w-2 h-2 rounded-full ml-1
        ${status === 'pending' ? 'bg-amber-500' : ''}
        ${status === 'approved' ? 'bg-emerald-500' : ''}
        ${status === 'rejected' ? 'bg-red-500' : ''}
      `}></div>
    </span>
  );
};

export default StatusBadge;