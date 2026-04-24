import React from 'react';
import { Icon } from '@iconify/react';
import { Alert, AlertTitle, AlertDescription } from 'src/components/ui/alert';
import { useToast } from 'src/lib/ToastContext';

export function ToastContainer(): React.JSX.Element {
  const { toasts, removeToast } = useToast();

  const getIcon = (variant: string): string => {
    switch (variant) {
      case 'success':
        return 'solar:check-circle-bold';
      case 'error':
        return 'solar:close-circle-bold';
      case 'warning':
        return 'solar:warning-circle-bold';
      case 'info':
        return 'solar:info-circle-bold';
      default:
        return 'solar:bell-bold';
    }
  };

  return (
    <div className="fixed bottom-4 right-4 space-y-3 z-50 max-w-md">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="animate-in fade-in slide-in-from-bottom-4 duration-300"
        >
          <Alert
            variant={
              toast.variant === 'success'
                ? 'lightsuccess'
                : toast.variant === 'error'
                  ? 'lighterror'
                  : toast.variant === 'warning'
                    ? 'lightwarning'
                    : 'lightinfo'
            }
            className="flex items-start gap-4 pr-6"
          >
            <Icon
              icon={getIcon(toast.variant)}
              width={20}
              height={20}
              className="mt-0.5 flex-shrink-0"
            />
            <div className="flex-1">
              {toast.title && <AlertTitle>{toast.title}</AlertTitle>}
              {toast.description && (
                <AlertDescription>{toast.description}</AlertDescription>
              )}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-gray-500 hover:text-gray-700 flex-shrink-0 mt-0.5"
              aria-label="Close notification"
            >
              <Icon icon="solar:close-circle-bold" width={20} height={20} />
            </button>
          </Alert>
        </div>
      ))}
    </div>
  );
}
