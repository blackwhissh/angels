import React, { useEffect, useState } from "react";
import apiClient from "../services/apiClient";
import { useTranslation } from "react-i18next";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorDisplay from "../components/ErrorDisplay";
import NotFound from "../components/NotFound";
import Pagination from "../components/Pagination";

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

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorDisplay message={error} />;
  if (!artists || artists.length === 0) return <NotFound />;

  return (
    <div className="flex flex-col flex-grow px-4 sm:px-6 md:px-8 lg:px-16">
      <div className="layout-container flex h-full grow flex-col">
        <div className="flex flex-1 justify-center py-4 sm:py-6 md:py-8">
          <div className="layout-content-container flex flex-col max-w-[1200px] w-full">
            <div className="flex flex-wrap justify-between gap-3 p-2 sm:p-4">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#111618] tracking-tight min-w-[200px]">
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
                    className="border border-gray-200 cursor-pointer hover:shadow-lg rounded-md p-4 flex flex-col items-center text-center hover:shadow-md transition-shadow"
                    onClick={() => window.location.href = `/artist/get/${artist.artistId}`}
                  >
                    <div className="w-32 h-32 sm:w-40 sm:h-40 mb-3">
                      <img
                        src={artist.imageUrl}
                        alt={name}
                        className="w-full h-full object-cover rounded-full"
                        loading="lazy"
                      />
                    </div>
                    <h3 className="font-semibold text-base sm:text-lg text-[#111618]">
                      {name}
                    </h3>

                    <h4 className="text-gray-600 text-sm sm:text-base">
          {artistTypes.map((type) => t(`artistTypes.${type}`)).join(", ")}
        </h4>
                  </div>
                );
              })}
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
