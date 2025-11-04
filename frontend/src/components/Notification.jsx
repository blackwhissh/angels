import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

/**
 * Show success notification
 */
export const showSuccess = (message) => {
  toast.success(message, {
    position: "top-center",
    autoClose: 4000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    className: 'bg-success-50 text-success-800 border-l-4 border-success-500',
    bodyClassName: 'font-medium text-sm',
  });
};

/**
 * Show error notification
 */
export const showError = (message) => {
  toast.error(message, {
    position: "top-center",
    autoClose: 5000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    className: 'bg-error-50 text-error-800 border-l-4 border-error-500',
    bodyClassName: 'font-medium text-sm',
  });
};

/**
 * Show warning notification
 */
export const showWarning = (message) => {
  toast.warning(message, {
    position: "top-center",
    autoClose: 4000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    className: 'bg-warning-50 text-warning-800 border-l-4 border-warning-500',
    bodyClassName: 'font-medium text-sm',
  });
};

/**
 * Show info notification
 */
export const showInfo = (message) => {
  toast.info(message, {
    position: "top-center",
    autoClose: 4000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    className: 'bg-info-50 text-info-800 border-l-4 border-info-500',
    bodyClassName: 'font-medium text-sm',
  });
};

/**
 * Toast notification container component
 * Should be placed once in the root App component
 */
export const NotificationContainer = () => (
  <ToastContainer
    position="top-center"
    autoClose={4000}
    hideProgressBar={false}
    newestOnTop={true}
    closeOnClick
    rtl={false}
    pauseOnFocusLoss
    draggable
    pauseOnHover
    limit={5}
    toastClassName="rounded-xl shadow-medium"
    bodyClassName="p-3"
  />
);