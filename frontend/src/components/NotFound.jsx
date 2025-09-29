import { useTranslation } from "react-i18next";

const NotFound = () => {
  const { t } = useTranslation();
  return (
    <div className="flex justify-center items-center min-h-screen">
      <p>{t("itemNotFound")}</p>
    </div>
  );
};

export default NotFound;