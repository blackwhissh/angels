const LoadingSpinner = ({ size = 'md', className = '' }) => {
  const sizeClasses = {
    sm: 'h-6 w-6 border-t border-b',
    md: 'h-12 w-12 border-t-2 border-b-2',
    lg: 'h-16 w-16 border-t-4 border-b-4',
  };

  return (
    <div className={`flex justify-center items-center min-h-screen ${className}`} role="status" aria-label="Loading">
      <div className={`animate-spin rounded-full ${sizeClasses[size]} border-primary-500`}>
        <span className="sr-only">Loading...</span>
      </div>
    </div>
  );
};

export default LoadingSpinner;