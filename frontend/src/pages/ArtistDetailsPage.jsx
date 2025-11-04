import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import apiClient from "../services/apiClient";
import { useTranslation } from "react-i18next";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorDisplay from "../components/ErrorDisplay";
import NotFound from "../components/NotFound";
import Pagination from "../components/Pagination";
import { SkeletonCard } from "../components/SkeletonLoader";
import EmptyState from "../components/EmptyState";

const ArtistDetailsPage = () => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;
  const { artistId } = useParams();
  const navigate = useNavigate();

  const [artist, setArtist] = useState(null);
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [artworksLoading, setArtworksLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isBioExpanded, setIsBioExpanded] = useState(false);
  const [showExpandButton, setShowExpandButton] = useState(false);
  const bioRef = useRef(null);

  useEffect(() => {
    const fetchArtistAndArtworks = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch artist details
        const artistRes = await apiClient.get(`/artist/get/${artistId}`);
        if (artistRes.status !== 200) throw new Error(t("failedToFetchArtist"));
        setArtist(artistRes.data);

        // Fetch artworks by artist
        await fetchArtworks(artistRes.data, 0);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (artistId) {
      fetchArtistAndArtworks();
    }
  }, [artistId, currentLang, t]);

  const fetchArtworks = async (artistData, pageNumber) => {
    try {
      setArtworksLoading(true);
      
      const artistName = currentLang === "ka"
        ? artistData.artistNameKa
        : artistData.artistNameEn;

      const artworksRes = await apiClient.get("/item/get-all-by-artist-full", {
        params: {
          artistEn: artistName,
          lang: currentLang,
          page: pageNumber,
          size: 12
        },
      });

      if (artworksRes.status === 200) {
        setArtworks(artworksRes.data.content || []);
        setTotalPages(artworksRes.data.totalPages || 1);
      }
    } catch (err) {
      console.error("Failed to fetch artworks:", err);
      setArtworks([]);
    } finally {
      setArtworksLoading(false);
    }
  };

  useEffect(() => {
    if (artist && page > 0) {
      fetchArtworks(artist, page);
    }
  }, [page, currentLang]);

  // Reset expanded state when artist or language changes
  useEffect(() => {
    setIsBioExpanded(false);
  }, [artist?.artistId, currentLang]);

  // Check if bio text exceeds 4 rows
  useEffect(() => {
    if (bioRef.current && artist) {
      const bio = currentLang === "ka" ? artist.artistBioKa : artist.artistBioEn;
      if (bio) {
        const bioElement = bioRef.current;
        // Use setTimeout to ensure DOM is fully rendered
        setTimeout(() => {
          // Temporarily expand to measure full height
          const originalMaxHeight = bioElement.style.maxHeight;
          bioElement.style.maxHeight = 'none';
          const fullHeight = bioElement.scrollHeight;
          // Reset to collapsed state
          bioElement.style.maxHeight = originalMaxHeight || '6rem';
          // Calculate 4 rows height (approximately 6rem or 96px with line-height 1.5 and text-base)
          const lineHeight = parseFloat(getComputedStyle(bioElement).lineHeight);
          const fourRowsHeight = lineHeight * 4;
          setShowExpandButton(fullHeight > fourRowsHeight);
        }, 100);
      } else {
        setShowExpandButton(false);
      }
    }
  }, [artist, currentLang]);

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  const redirectToItem = (itemId) => {
    navigate(`/item/get/${itemId}`);
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorDisplay message={error} t={t} />;
  if (!artist) return <NotFound />;

  const name = currentLang === "ka" ? artist.artistNameKa : artist.artistNameEn;
  const bio = currentLang === "ka" ? artist.artistBioKa : artist.artistBioEn;
  const artistTypes = artist.artistTypes?.map((type) => {
    if (currentLang === "ka") {
      return type === "PAINTER" ? "მხატვარი" : type === "SCULPTOR" ? "მოქანდაკე" : type;
    }
    return type === "PAINTER" ? "Painter" : type === "SCULPTOR" ? "Sculptor" : type;
  }) || [];

  return (
    <div className="flex flex-col flex-grow px-4 sm:px-6 md:px-8 lg:px-16">
      <div className="layout-container flex h-full grow flex-col">
        <div className="flex flex-1 justify-center py-4 sm:py-6 md:py-8">
          <div className="layout-content-container flex flex-col max-w-[1200px] w-full">
            
            {/* Artist Preview Section */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
              <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                {/* Artist Image */}
                <div
                  className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 bg-center bg-no-repeat bg-cover rounded-full flex-shrink-0"
                  style={{ backgroundImage: `url(${artist.imageUrl})` }}
                ></div>

                {/* Artist Info */}
                <div className="flex-1 text-center md:text-left">
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                    {name}
                  </h1>
                  
                  {artistTypes.length > 0 && (
                    <p className="text-gray-600 text-sm sm:text-base mb-4">
                      {artistTypes.join(", ")}
                    </p>
                  )}

                  {bio && (
                    <div className="relative">
                      <div
                        ref={bioRef}
                        className={`text-gray-700 text-base sm:text-lg leading-relaxed whitespace-pre-wrap transition-all duration-300 ease-in-out ${
                          !isBioExpanded ? 'max-h-24 overflow-hidden' : ''
                        }`}
                        style={{
                          maxHeight: isBioExpanded ? 'none' : '6rem', // 4 rows approximate height
                        }}
                      >
                        {bio}
                      </div>
                      
                      {/* Gradient fade overlay when collapsed */}
                      {!isBioExpanded && showExpandButton && (
                        <div 
                          className="absolute bottom-0 left-0 right-0 h-12 pointer-events-none"
                          style={{
                            background: 'linear-gradient(to bottom, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 1))'
                          }}
                        />
                      )}
                      
                      {/* Show More/Show Less button */}
                      {showExpandButton && (
                        <button
                          onClick={() => setIsBioExpanded(!isBioExpanded)}
                          className="mt-2 text-orange-500 hover:text-orange-600 font-medium text-sm transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 rounded px-2 py-1"
                          aria-label={isBioExpanded ? t("showLess", "Show Less") : t("showMore", "Show More")}
                        >
                          {isBioExpanded ? (
                            <span className="flex items-center gap-1">
                              {t("showLess", "Show Less")}
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                              </svg>
                            </span>
                          ) : (
                            <span className="flex items-center gap-1">
                              {t("showMore", "Show More")}
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                              </svg>
                            </span>
                          )}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Artworks Section */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
                  {t("artworks")}
                </h2>
                <span className="text-sm text-gray-500">
                  {artworks.length} {t("privateCollection.items", "items")}
                </span>
              </div>

              {/* Artworks Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {artworksLoading && (
                  <>
                    <SkeletonCard />
                    <SkeletonCard />
                    <SkeletonCard />
                    <SkeletonCard />
                    <SkeletonCard />
                    <SkeletonCard />
                    <SkeletonCard />
                    <SkeletonCard />
                  </>
                )}
                
                {!artworksLoading && artworks.map((artwork) => {
                  const artistName = currentLang === "ka" ? artwork.artistKa : artwork.artistEn;
                  const artworkTitle = currentLang === "ka" ? (artwork.titleKa || artwork.titleEn) : (artwork.titleEn || artwork.titleKa);

                  return (
                    <div
                      key={artwork.itemId}
                      className="border border-gray-200 rounded-lg p-4 flex flex-col items-center cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105"
                      onClick={() => redirectToItem(artwork.itemId)}
                      role="link"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          redirectToItem(artwork.itemId);
                        }
                      }}
                      aria-label={t("viewItem", { title: artworkTitle })}
                    >
                      <img
                        src={artwork.imageUrl}
                        alt={artworkTitle}
                        className="mb-3 w-full h-48 object-cover rounded-lg"
                        loading="lazy"
                      />
                      <h3 className="font-semibold text-lg text-center text-gray-900 mb-1 line-clamp-2">
                        {artworkTitle}
                      </h3>
                      <p className="text-gray-600 text-sm text-center mb-2">
                        {artistName}
                      </p>
                      <p className="font-bold text-lg text-gray-900">
                        ${artwork.price.toFixed(2)}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Empty State */}
              {!artworksLoading && artworks.length === 0 && (
                <EmptyState
                  icon={
                    <svg className="mx-auto h-16 w-16 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  }
                  title={t('privateCollection.noArtworks', 'No artworks found')}
                  description={t('privateCollection.noArtworksDesc', 'This artist has no artworks available yet.')}
                />
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-8">
                  <Pagination
                    page={page}
                    setPage={handlePageChange}
                    totalPages={totalPages}
                    t={t}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArtistDetailsPage;
