import { AlertCircle, CheckCircle, X } from 'lucide-react';

interface ToastNotificationProps {
  message: {
    title: string;
    description: string;
    type: 'success' | 'error';
  } | null;
  onClose: () => void;
}

const ToastNotification: React.FC<ToastNotificationProps> = ({ message, onClose }) => {
  if (!message) return null;

  return (
    <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
      message.type === 'success' 
        ? 'bg-green-100 border border-green-300 text-green-800' 
        : 'bg-red-100 border border-red-300 text-red-800'
    }`}>
      <div className="flex items-start gap-3">
        {message.type === 'success' ? (
          <CheckCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
        ) : (
          <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
        )}
        <div>
          <p className="font-semibold">{message.title}</p>
          <p className="text-sm">{message.description}</p>
        </div>
        <button 
          onClick={onClose}
          className="ml-4 text-gray-500 hover:text-gray-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default ToastNotification;