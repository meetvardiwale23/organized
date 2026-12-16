'use client';

import { useState, useEffect } from 'react';

export function Toaster() {
  const [toast, setToast] = useState<string | null>(null);

  // Show a toast message
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  // Expose showToast globally for use in other components
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).showToast = showToast;
    }
  }, []);

  if (!toast) return null;

  return (
    <div className="toast">{toast}</div>
  );
}