import React from 'react';
import { useTranslation } from 'react-i18next';

const ErrorBoundary = ({ error, onRetry, title, children }) => {
  const { t } = useTranslation();

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md w-full">
          <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full">
            <svg
              className="w-6 h-6 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          
          <h3 className="text-lg font-semibold text-red-800 mb-2">
            {title || t('error.occurred', 'Something went wrong')}
          </h3>
          
          <p className="text-red-600 mb-4 text-sm">
            {error.message || t('error.generic', 'An unexpected error occurred. Please try again.')}
          </p>
          
          {onRetry && (
            <button
              onClick={onRetry}
              className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors button-press focus-ring"
            >
              {t('error.tryAgain', 'Try Again')}
            </button>
          )}
        </div>
      </div>
    );
  }

  return children;
};

export default ErrorBoundary;
