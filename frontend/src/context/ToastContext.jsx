import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext();

export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map(toast => {
          let bgColor = 'bg-surface-container-highest border-outline';
          let textColor = 'text-on-surface';
          let icon = 'info';
          
          if (toast.type === 'error') {
            bgColor = 'bg-error border-error-container';
            textColor = 'text-on-error';
            icon = 'error';
          } else if (toast.type === 'success') {
            bgColor = 'bg-primary border-primary-container';
            textColor = 'text-on-primary';
            icon = 'check_circle';
          } else if (toast.type === 'loot') {
             bgColor = 'bg-secondary border-secondary-fixed-variant';
             textColor = 'text-on-secondary';
             icon = 'workspace_premium';
          }

          return (
            <div key={toast.id} className={`pointer-events-auto border-4 p-4 flex items-center gap-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)] animate-[slideInRight_0.3s_ease-out] ${bgColor}`}>
              <span className={`material-symbols-outlined ${textColor}`}>{icon}</span>
              <span className={`font-headline font-bold text-sm uppercase ${textColor}`}>{toast.message}</span>
              <button onClick={() => removeToast(toast.id)} className={`material-symbols-outlined ml-4 text-sm opacity-70 hover:opacity-100 ${textColor}`}>close</button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};
