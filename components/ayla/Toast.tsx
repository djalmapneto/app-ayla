"use client";

import { useEffect } from "react";

export default function Toast({
  message,
  onClose,
}: {
  message: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const t = setTimeout(onClose, 2200);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className="fixed left-1/2 -translate-x-1/2 top-4 z-50 bg-brand-purple text-white px-5 py-3 rounded-2xl shadow-pop font-bold animate-pop-in">
      {message}
    </div>
  );
}
