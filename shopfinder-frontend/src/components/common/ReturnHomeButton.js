import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function ReturnHomeButton() {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate('/')}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-sm font-medium text-slate-700 shadow-xs hover:bg-slate-50 transition-colors"
      aria-label="Return home"
    >
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
        <path d="M15 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Home
    </button>
  );
}
