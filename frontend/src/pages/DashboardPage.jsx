import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "react-i18next";
import EmblaCarousel from "../components/EmblaCarousel";

function DashboardPage() {
  const { accessToken, logout } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // Embla Carousel options (restored original breakpoints)
  const emblaOptions = {
    loop: true,
    align: "start",
    slidesToScroll: 1,
    dragFree: true, // Added for smoother UX
    breakpoints: {
      "(max-width: 767px)": {
        slidesToShow: 1,
        slideSpacing: 10,
      },
      "(min-width: 768px)": {
        slidesToShow: 3,
        slideSpacing: 20,
      },
      "(min-width: 1024px)": {
        slidesToShow: 3,
        slideSpacing: 25,
      },
    },
  };

  // Slide indices
  const slides = [1, 2, 3, 4];

  return (
    <div className="flex flex-col flex-grow px-4 sm:px-6 md:px-8 lg:px-16">
      <div className="layout-container flex h-full grow flex-col">
        <div className="flex flex-1 justify-center py-4 sm:py-6 md:py-8">
          <div className="layout-content-container flex flex-col max-w-[960px] flex-1">
          {/* Hero Section */}
          <div className="@container">
            <div className="relative rounded-xl overflow-hidden min-h-[360px] sm:min-h-[400px] md:min-h-[480px] group">
              {/* Background image (restored original) */}
              <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-500 ease-in-out group-hover:scale-105"
                style={{
                  backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.1), rgba(0, 0, 0, 0.4)), url("/main.jpg")`,
                }}
              ></div>

              {/* Content over image */}
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 sm:gap-6 md:gap-8 p-4 sm:p-6">
                <div className="flex flex-col gap-2 text-center text-white">
                  <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black leading-tight tracking-[-0.033em]">
                    {t("welcome")}
                  </h1>
                  <h2 className="text-sm sm:text-base md:text-base max-w-[600px]">
                    {t("tagline")}
                  </h2>
                </div>
                <button
                  className="min-w-[120px] h-10 sm:h-12 px-4 sm:px-5 bg-[#ed8b2a] text-[#181411] text-sm sm:text-base font-bold rounded-xl transition duration-300 hover:brightness-110 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#ed8b2a] focus:ring-opacity-50"
                  onClick={() => navigate("/shop")}
                  aria-label={t("shopNow")}
                >
                  <span className="truncate">{t("shopNow")}</span>
                </button>
              </div>
            </div>
          </div>

          {/* About Section */}
          <h2 className="text-[#ed8b2a] text-xl sm:text-[22px] font-bold leading-tight tracking-[-0.015em] px-4 pb-3 pt-5 text-center">
            {t("about")}
          </h2>
          <p className="text-[#f4f2f0] text-sm sm:text-base font-normal leading-relaxed pb-3 pt-1 px-4 text-center max-w-[800px] mx-auto">
            {t("aboutDesc")}
          </p>

          {/* Embla Carousel */}
          <div
            className="relative overflow-x-hidden snap-x snap-mandatory scroll-smooth"
            style={{
              WebkitMaskImage:
                "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
              maskImage:
                "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
              WebkitMaskRepeat: "no-repeat",
              maskRepeat: "no-repeat",
              WebkitMaskSize: "100% 100%",
              maskSize: "100% 100%",
            }}
          >
            <EmblaCarousel slides={slides} options={emblaOptions} />
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;