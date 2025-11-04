import React from 'react';
import { useTranslation } from 'react-i18next';

const ErrorDisplay = ({ message, onRetry, title }) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center">
      <div className="bg-error-50 border border-error-200 rounded-xl p-6 max-w-md w-full shadow-soft">
        <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-error-100 rounded-full">
          <svg
            className="w-6 h-6 text-error-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
        </div>
        
        <h3 className="text-lg font-semibold text-error-800 mb-2">
          {title || t('error.occurred', 'Something went wrong')}
        </h3>
        
        <p className="text-error-600 mb-4 text-sm">
          {message || t('error.generic', 'An unexpected error occurred. Please try again.')}
        </p>
        
        {onRetry && (
          <button
            onClick={onRetry}
            className="bg-error-600 text-white px-4 py-2 rounded-xl hover:bg-error-700 focus:outline-none focus:ring-2 focus:ring-error-500 focus:ring-offset-2 transition-colors button-press min-h-[44px]"
            aria-label={t('error.tryAgain', 'Try Again')}
          >
            {t('error.tryAgain', 'Try Again')}
          </button>
        )}
      </div>
    </div>
  );
};

export default ErrorDisplay;