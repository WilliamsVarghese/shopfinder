import React from 'react';

export default function StepProgress({ currentStep, totalSteps }) {
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2">
        {[...Array(totalSteps)].map((_, index) => (
          <div key={index} className={`flex items-center ${index < totalSteps - 1 ? 'flex-1' : ''}`}>
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                index + 1 <= currentStep
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-200 text-slate-600'
              }`}
            >
              {index + 1}
            </div>
            {index < totalSteps - 1 && (
              <div className="flex-1 h-1 mx-2 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    index + 1 < currentStep ? 'bg-emerald-600 w-full' : 'w-0'
                  }`}
                />
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="text-xs font-medium text-slate-500 text-center">
        Step {currentStep} of {totalSteps}
      </div>
    </div>
  );
}
