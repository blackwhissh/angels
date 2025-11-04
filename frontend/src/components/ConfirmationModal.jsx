import React from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Reusable confirmation modal component
 * Replaces window.confirm with a styled, accessible modal
 */
const ConfirmationModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText, 
  cancelText,
  variant = 'danger', // 'danger', 'warning', 'info'
  isLoading = false 
}) => {
  const { t } = useTranslation();

  if (!isOpen) return null;

  const variantStyles = {
    danger: {
      icon: (
        <svg className="w-6 h-6 text-error-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      ),
      buttonBg: 'bg-error-600 hover:bg-error-700 focus:ring-error-500',
      iconBg: 'bg-error-100',
    },
    warning: {
      icon: (
        <svg className="w-6 h-6 text-warning-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      ),
      buttonBg: 'bg-warning-600 hover:bg-warning-700 focus:ring-warning-500',
      iconBg: 'bg-warning-100',
    },
    info: {
      icon: (
        <svg className="w-6 h-6 text-info-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      buttonBg: 'bg-info-600 hover:bg-info-700 focus:ring-info-500',
      iconBg: 'bg-info-100',
    },
  };

  const styles = variantStyles[variant] || variantStyles.danger;

  const handleConfirm = () => {
    onConfirm();
    if (!isLoading) {
      onClose();
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !isLoading) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirmation-modal-title"
      aria-describedby="confirmation-modal-message"
    >
      <div className="bg-white rounded-2xl shadow-large max-w-md w-full p-6 animate-slide-in">
        {/* Icon */}
        <div className={`flex items-center justify-center w-12 h-12 mx-auto mb-4 ${styles.iconBg} rounded-full`}>
          {styles.icon}
        </div>

        {/* Title */}
        <h3
          id="confirmation-modal-title"
          className="text-lg font-semibold text-neutral-900 mb-2 text-center"
        >
          {title || t('confirmation.title', 'Confirm Action')}
        </h3>

        {/* Message */}
        <p
          id="confirmation-modal-message"
          className="text-neutral-600 mb-6 text-sm text-center"
        >
          {message || t('confirmation.message', 'Are you sure you want to proceed?')}
        </p>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 px-4 py-2.5 text-sm font-medium text-neutral-700 bg-neutral-100 rounded-xl hover:bg-neutral-200 focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
          >
            {cancelText || t('confirmation.cancel', 'Cancel')}
          </button>
          <button
            onClick={handleConfirm}
            disabled={isLoading}
            className={`flex-1 px-4 py-2.5 text-sm font-medium text-white ${styles.buttonBg} rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px] flex items-center justify-center`}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {t('confirmation.processing', 'Processing...')}
              </>
            ) : (
              confirmText || t('confirmation.confirm', 'Confirm')
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;

