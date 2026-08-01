import React, { useEffect } from 'react';
import { CheckCircle, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        useEffect(() => {
          const timer = setTimeout(() => {
            onDismiss(toast.id);
          }, 4500);
          return () => clearTimeout(timer);
        }, [toast.id]);

        const icons = {
          success: <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />,
          error: <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />,
          warning: <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />,
          info: <Info className="w-5 h-5 text-blue-600 shrink-0" />,
        };

        const bgStyles = {
          success: 'bg-white border-green-200 text-green-900 shadow-lg',
          error: 'bg-white border-red-200 text-red-900 shadow-lg',
          warning: 'bg-white border-amber-200 text-amber-900 shadow-lg',
          info: 'bg-white border-blue-200 text-blue-900 shadow-lg',
        };

        const barStyles = {
          success: 'bg-green-500',
          error: 'bg-red-500',
          warning: 'bg-amber-500',
          info: 'bg-blue-500',
        };

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto relative flex items-start gap-3 p-4 rounded-xl border ${bgStyles[toast.type]} animate-slide-up overflow-hidden transition-all`}
          >
            <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${barStyles[toast.type]}`} />
            <div className="mt-0.5">{icons[toast.type]}</div>
            <div className="flex-1 text-xs font-medium leading-relaxed pr-2">
              {toast.message}
            </div>
            <button
              onClick={() => onDismiss(toast.id)}
              className="text-gray-400 hover:text-gray-700 p-1 rounded transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
