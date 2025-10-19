import React from 'react';

export default function StepProgress({ currentStep, totalSteps }) {
  return (
    <div className="mb-8">
      <div className="flex justify-between mb-2">
        {[...Array(totalSteps)].map((_, index) => (
          <div 
            key={index}
            className={`flex items-center ${
              index < totalSteps - 1 ? 'flex-1' : ''
            }`}
          >
            <div className={`
              w-8 h-8 rounded-full flex items-center justify-center
              ${index + 1 <= currentStep 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-600'
              }
            `}>
              {index + 1}
            </div>
            {index < totalSteps - 1 && (
              <div className="flex-1 h-1 mx-2">
                <div className={`
                  h-full
                  ${index + 1 < currentStep 
                    ? 'bg-blue-600' 
                    : 'bg-gray-200'
                  }
                `}></div>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="text-sm text-gray-500 text-center">
        Step {currentStep} of {totalSteps}
      </div>
    </div>
  );
}