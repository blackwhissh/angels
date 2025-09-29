const ErrorDisplay = ({ message, t }) => (
  <div className="flex justify-center items-center min-h-screen text-red-500">
    <p>{t("error")}: {message}</p>
  </div>
);

export default ErrorDisplay;