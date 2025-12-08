import { AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';

interface AlertMessageProps {
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
}

export function AlertMessage({ type, message }: AlertMessageProps) {
  const config = {
    success: {
      icon: CheckCircle,
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      textColor: 'text-green-600',
    },
    error: {
      icon: AlertCircle,
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      textColor: 'text-red-600',
    },
    warning: {
      icon: AlertTriangle,
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      textColor: 'text-yellow-600',
    },
    info: {
      icon: Info,
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      textColor: 'text-blue-600',
    },
  };

  const { icon: Icon, bgColor, borderColor, textColor } = config[type];

  return (
    <div className={`${bgColor} border ${borderColor} rounded-lg p-3 flex items-start gap-2`}>
      <Icon className={`w-5 h-5 ${textColor} shrink-0 mt-0.5`} />
      <p className={`text-sm ${textColor}`}>{message}</p>
    </div>
  );
}
