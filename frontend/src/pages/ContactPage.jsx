import { useTranslation } from "react-i18next";

export default function ContactPage() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col flex-grow px-4 sm:px-6 md:px-8 lg:px-16 py-4 sm:py-6">
      <div className="layout-container flex h-full grow flex-col">
        <div className="flex flex-1 justify-center">
          <div className="layout-content-container flex flex-col max-w-[1200px] w-full">
            <h2 className="text-[#ed8b2a] text-xl sm:text-2xl md:text-3xl font-bold leading-tight tracking-[-0.015em] p-2 sm:p-4 pb-3 pt-4 sm:pt-5">
              {t("contactInformation")}
            </h2>
            <p className="text-[#ed8b2a] text-sm sm:text-base font-normal leading-normal p-2 sm:p-4 pb-2 pt-1">
              {t("email")}:{" "}
              <a
                href="mailto:blackwhissh@gmail.com"
                className="hover:underline focus:outline-none focus:ring-2 focus:ring-[#ed8b2a] focus:ring-opacity-50"
                aria-label={t("sendEmail", { email: "blackwhissh@gmail.com" })}
              >
                blackwhissh@gmail.com
              </a>
            </p>
            <p className="text-[#ed8b2a] text-sm sm:text-base font-normal leading-normal p-2 sm:p-4 pb-3 pt-1">
              {t("phone")}:{" "}
              <a
                href="tel:+995598928444"
                className="hover:underline focus:outline-none focus:ring-2 focus:ring-[#ed8b2a] focus:ring-opacity-50"
                aria-label={t("callPhone", { phone: "+995 598 928 444" })}
              >
                +995 598 928 444
              </a>
            </p>
            <h2 className="text-[#ed8b2a] text-xl sm:text-2xl md:text-3xl font-bold leading-tight tracking-[-0.015em] p-2 sm:p-4 pb-3 pt-4 sm:pt-5">
              {t("ourLocation")}
            </h2>
            <div className="p-2 sm:p-4">
              <iframe
                title={t("googleMapTitle")}
                className="rounded-xl w-full h-[300px] sm:h-[400px] md:h-[500px] shadow-md"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d186.1596959403776!2d44.7768647388516!3d41.70853841251415!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x40440d6011535875%3A0x83c2809854b0e6a0!2zQW5nZWxzIE11c2V1bSDhg5Dhg5zhg5Lhg5Thg5rhg53hg5bhg5Thg5Hhg5jhg6Eg4YOb4YOj4YOW4YOU4YOj4YOb4YOY!5e0!3m2!1ska!2sge!4v1754349930506!5m2!1ska!2sge"
                aria-label={t("mapLocation", { location: "Angels Museum" })}
              ></iframe>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}