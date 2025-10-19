import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function ReturnHomeButton() {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate('/')}
      className="inline-flex items-center gap-2 px-3 py-1 rounded bg-white shadow-sm hover:shadow-md"
      aria-label="Return home"
    >
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none"><path d="M3 11.5L12 4l9 7.5" stroke="currentColor" strokeWidth="1.5"/></svg>
      Home
    </button>
  );
}