import React from 'react';
import { useTranslation } from 'react-i18next';

const EmptyState = ({ 
  icon, 
  title, 
  description, 
  action, 
  actionText, 
  onAction 
}) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="mb-6">
        {icon || (
          <svg
            className="mx-auto h-16 w-16 text-[#ed8b2a]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        )}
      </div>
      
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        {title || t('emptyState.title', 'No items found')}
      </h3>
      
      <p className="text-gray-600 mb-6 max-w-md">
        {description || t('emptyState.description', 'There are no items to display at the moment.')}
      </p>
      
      {action && onAction && (
        <button
          onClick={onAction}
          className="bg-[#ed8b2a] text-white px-6 py-3 rounded-lg hover:bg-[#faa83c] transition-colors button-press focus-ring"
        >
          {actionText || t('emptyState.action', 'Get Started')}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
