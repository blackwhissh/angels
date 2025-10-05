import React, { useEffect, useState } from "react";
import apiClient from "../services/apiClient";
import { useTranslation } from "react-i18next";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorDisplay from "../components/ErrorDisplay";
import NotFound from "../components/NotFound";
import Pagination from "../components/Pagination";
import EmptyState from "../components/EmptyState"; // Import EmptyState

const ArtistPage = () => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;

  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    const fetchArtists = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get("/artist/get-all", {
          params: {
            page,
            size: 9,
            sort: "created,desc",
          },
        });

        if (response.status !== 200) {
          throw new Error(t("failedToFetchArtists"));
        }

        const data = response.data;
        setArtists(data.content || []);
        setTotalPages(data.totalPages || 0);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchArtists();
  }, [page, currentLang, t]);

  const clearFilters = () => {
    // If you have filters in the future, you can add them here
    setPage(0);
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorDisplay message={error} />;

  return (
    <div className="flex flex-col flex-grow px-4 sm:px-6 md:px-8 lg:px-16">
      <div className="layout-container flex h-full grow flex-col">
        <div className="flex flex-1 justify-center py-4 sm:py-6 md:py-8">
          <div className="layout-content-container flex flex-col max-w-[1200px] w-full">
            <div className="flex flex-wrap justify-between gap-3 p-2 sm:p-4">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight min-w-[200px]">
                {t("artists")}
              </h1>
            </div>

            {/* Artist cards grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 p-2 sm:p-4 bg-white rounded-xl">
              {artists.map((artist) => {
                const name =
                  currentLang === "ka"
                    ? artist.artistNameKa
                    : artist.artistNameEn;

                const bio =
                  currentLang === "ka"
                    ? artist.artistBioKa
                    : artist.artistBioEn;
                const artistTypes = artist.artistTypes;

                return (
                  <div
                    key={artist.artistId}
                    className="border border-gray-200 rounded-md p-4 flex flex-col items-center text-center hover:shadow-lg transition-all duration-200 cursor-pointer hover:scale-105"
                    onClick={() => window.location.href = `/artist/get/${artist.artistId}`}
                    role="link"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        window.location.href = `/artist/get/${artist.artistId}`;
                      }
                    }}
                    aria-label={t("viewArtist", { name })}
                  >
                    <div className="w-32 h-32 sm:w-40 sm:h-40 mb-3">
                      <img
                        src={artist.imageUrl}
                        alt={name}
                        className="w-full h-full object-cover rounded-full hover:scale-105 transition-transform"
                        loading="lazy"
                      />
                    </div>
                    <h3 className="font-semibold text-base sm:text-lg text-[#111618] hover:text-orange-500 transition-colors">
                      {name}
                    </h3>

                    <h4 className="text-gray-600 text-sm sm:text-base">
                      {artistTypes.map((type) => t(`artistTypes.${type}`)).join(", ")}
                    </h4>
                  </div>
                );
              })}

              {/* Empty State */}
              {artists.length === 0 && !loading && (
                <div className="col-span-full">
                  <EmptyState
                    icon={
                      <svg className="mx-auto h-16 w-16 text-[#ed8b2a]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    }
                    title={t('artists.noArtists', 'No artists found')}
                    description={" "}
                    action={false} // Set to true if you want a button
                    // actionText={t('artists.clearFilters', 'Clear Filters')}
                    // onAction={clearFilters}
                  />
                </div>
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <Pagination
                page={page}
                setPage={setPage}
                totalPages={totalPages}
                t={t}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArtistPage;