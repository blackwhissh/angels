import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import apiClient from "../services/apiClient";
import { useTranslation } from "react-i18next";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorDisplay from "../components/ErrorDisplay";
import NotFound from "../components/NotFound";
import EmblaCarousel from "../components/EmblaCarousel";

const ArtistDetailsPage = () => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;
  const { artistId } = useParams();

  const [artist, setArtist] = useState(null);
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchArtistAndArtworks = async () => {
      try {
        setLoading(true);
        // Fetch artist
        const artistRes = await apiClient.get(`/artist/get/${artistId}`);
        if (artistRes.status !== 200) throw new Error(t("failedToFetchArtist"));
        setArtist(artistRes.data);

        // Fetch artworks by artist
        const artistName = currentLang === "ka"
          ? artistRes.data.artistNameKa
          : artistRes.data.artistNameEn;

        const artworksRes = await apiClient.get("/item/get-all-by-artist", {
          params: {
            artistEn: artistName,
            lang: currentLang,
            page: 0,
            size: 5
          },
        });
        console.log(artworksRes);

        if (artworksRes.status === 200) {
          setArtworks(artworksRes.data.content || []);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchArtistAndArtworks();
  }, [artistId, currentLang, t]);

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

  // Map artworks for carousel slides
  const slides = artworks.map((art) => ({
    id: art.itemId,
    title: currentLang === 'ka' ? (art.titleKa || art.titleEn) : (art.titleEn || art.titleKa),
    imageUrl: art.imageUrl,
    price: art.price,
  }));

  return (
    <div className="px-4 md:px-40 flex justify-center flex-grow py-5">
      <div className="bg-white rounded-2xl shadow-lg max-w-[960px] w-full p-6 flex flex-col">
        {/* Artist Image */}
        <div
          className="w-48 h-48 sm:w-56 sm:h-56 md:w-64 md:h-64 bg-center bg-no-repeat bg-cover rounded-full mb-6 mx-auto"
          style={{ backgroundImage: `url(${artist.imageUrl})` }}
        ></div>

        {/* Name */}
        <h1 className="text-[#111618] text-2xl sm:text-3xl md:text-4xl font-bold mb-3 text-center">
          {name}
        </h1>

        {/* Artist Types */}
        {artistTypes.length > 0 && (
          <p className="text-[#607c8a] text-sm sm:text-base mb-4 text-center">
            {artistTypes.join(", ")}
          </p>
        )}

        {/* Bio */}
        <p className="text-[#111618] text-base sm:text-lg mb-6 text-center">
          {bio || t("artist")}
        </p>

        {/* Artwork Carousel */}
        {slides.length > 0 && (
          <>
          <h2 className="text-[#111618] text-xl sm:text-2xl font-semibold mb-4">
            {t("artworks")}
          </h2>
            <EmblaCarousel
              slides={slides.map((slide) => slide.imageUrl)}
              options={{
                loop: true,
                align: "start",
                slidesToScroll: 1,
                dragFree: true,
                breakpoints: {
                  "(max-width: 767px)": { slidesToShow: 1, slideSpacing: 10 },
                  "(min-width: 768px)": { slidesToShow: 3, slideSpacing: 20 },
                  "(min-width: 1024px)": { slidesToShow: 3, slideSpacing: 25 },
                },
              }}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default ArtistDetailsPage;
