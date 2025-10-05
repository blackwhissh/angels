import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import { useAuth } from "../context/AuthContext";
import apiClient from "../services/apiClient";
import { useTranslation } from "react-i18next";
import Pagination from "../components/Pagination";
import { SkeletonCard } from "../components/SkeletonLoader";
import EmptyState from "../components/EmptyState";
const SOCKET_URL = process.env.REACT_APP_ITEMS_SOCKET_URL;

function ShopPage() {
  const [selectedArtist, setSelectedArtist] = useState("");
  const [selectedMedium, setSelectedMedium] = useState("");
  const [artists, setArtists] = useState([]);
  const [mediums, setMediums] = useState([]);
  const [sortOption, setSortOption] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;
  const { accessToken, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState(null);

  useEffect(() => {
    apiClient
      .get(`/item/artists/${currentLang}`)
      .then((res) => {
        setArtists(res.data) 
      console.log(res.data)}
        
      );
    apiClient.get("/item/mediums").then((res) => setMediums(res.data));
    console.log(artists);
  }, []);

  useEffect(() => {
    setLoading(true);
    apiClient
      .get("/item/get-all", {
        params: {
          page,
          size: 9,
          artist: selectedArtist || undefined,
          lang: currentLang, // "en" or "ka"
          medium: selectedMedium || undefined,
          sort: sortOption || undefined,
          minPrice: minPrice ? Number(minPrice) : undefined,
          maxPrice: maxPrice ? Number(maxPrice) : undefined,
        },
      })

      .then((res) => {
        setArtworks(res.data.content || []);
        setTotalPages(res.data.totalPages || 1);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });

    // Setup WebSocket connection for live updates
    const socket = new SockJS(`${SOCKET_URL}/ws-items`);
    const stompClient = new Client({
      webSocketFactory: () => socket,
      onConnect: () => {
        stompClient.subscribe("/topic/items", (message) => {
          const newItem = JSON.parse(message.body);
          if (page === 0) {
            setArtworks((prev) => [newItem, ...prev].slice(0, 9));
          }
        });

        stompClient.subscribe("/topic/items/removed", (message) => {
          const { itemIds } = JSON.parse(message.body);
          setArtworks((prev) =>
            prev.filter((item) => !itemIds.includes(item.itemId))
          );
        });
      },
      reconnectDelay: 5000,
    });

    stompClient.activate();

    return () => {
      stompClient.deactivate();
    };
  }, [page, selectedArtist, selectedMedium, sortOption, minPrice, maxPrice]);

  return (
    <div className="flex flex-col flex-grow px-4 sm:px-6 md:px-8 lg:px-16">
      <div className="layout-container flex h-full grow flex-col">
        <div className="flex flex-1 justify-center py-4 sm:py-6 md:py-8">
          <div className="layout-content-container flex flex-col max-w-[1200px] w-full">
            <div className="flex flex-wrap justify-between gap-3 p-2 sm:p-4">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight min-w-[200px]">
                {t("shop.title")}
              </h1>
            </div>

            {/* Toggle Filters Button (only on phones) */}
            <button
              onClick={() => setShowFilters(true)}
              className="sm:hidden mb-3 px-3 py-2 border rounded bg-white text-[#111618] shadow-sm"
            >
              {t("showFilters")}
            </button>

            {/* Drawer Overlay (mobile only) */}
            {showFilters && (
              <div
                className="fixed inset-0 bg-black bg-opacity-40 z-40 sm:hidden"
                onClick={() => setShowFilters(false)}
              ></div>
            )}

            {/* Filters Drawer for mobile */}
            <div
              className={`fixed top-0 left-0 h-full w-72 bg-white shadow-xl transform transition-transform duration-300 z-50 sm:hidden ${
                showFilters ? "translate-x-0" : "-translate-x-full"
              }`}
            >
              {/* Drawer Header */}
              <div className="flex justify-between items-center p-4 border-b">
                <h2 className="text-lg font-semibold">{t("filters")}</h2>
                <button
                  onClick={() => setShowFilters(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>

              {/* Drawer Content */}
              <div className="p-4 flex flex-col gap-4 overflow-y-auto h-full">
                {/* Artist */}
                <select
                  value={selectedArtist}
                  onChange={(e) =>
                    setSelectedArtist(JSON.parse(e.target.value))
                  }
                  className="border rounded p-2 text-sm"
                >
                  <option value="">{t("allArtists")}</option>
                  {artists.map((a) => (
                    <option
                      key={a.id}
                      value={JSON.stringify({ en: a.artistEn, ka: a.artistKa })}
                    >
                      {currentLang === "ka" ? a.artistKa : a.artistEn}
                    </option>
                  ))}
                </select>

                {/* Medium */}
                <select
                  value={selectedMedium}
                  onChange={(e) => setSelectedMedium(e.target.value)}
                  className="border rounded p-2 text-sm"
                >
                  <option value="">{t("allMediums")}</option>
                  {mediums.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>

                {/* Price Range */}
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium">
                    {t("priceRange")}:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full border rounded p-1 text-sm"
                      placeholder="Min"
                    />
                    <input
                      type="number"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full border rounded p-1 text-sm"
                      placeholder="Max"
                    />
                  </div>
                </div>

                {/* Sort */}
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                  className="border rounded p-2 text-sm"
                >
                  <option value="">{t("sortBy")}</option>
                  <option value="price,asc">{t("priceLowHigh")}</option>
                  <option value="price,desc">{t("priceHighLow")}</option>
                  <option value="title,asc">{t("titleAZ")}</option>
                  <option value="title,desc">{t("titleZA")}</option>
                </select>

                {/* Clear Filters */}
                <button
                  onClick={() => {
                    setSelectedArtist("");
                    setSelectedMedium("");
                    setSortOption("");
                    setMinPrice("");
                    setMaxPrice("");
                  }}
                  className="px-3 py-2 border rounded bg-gray-100 hover:bg-gray-200 text-sm"
                >
                  {t("clearFilters")}
                </button>
              </div>
            </div>

            {/* Filters always visible on desktop */}
            <div className="hidden sm:block w-full bg-white rounded-xl p-3 sm:p-4 mb-4">
              <div className="flex flex-wrap gap-3">
                <select
                  value={selectedArtist}
                  onChange={(e) => setSelectedArtist(e.target.value)}
                  className="border rounded p-2 text-sm sm:text-base"
                >
                  <option value="">{t(`allArtists`)}</option>
                  {artists.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedMedium}
                  onChange={(e) => setSelectedMedium(e.target.value)}
                  className="border rounded p-2 text-sm sm:text-base"
                >
                  <option value="">{t(`allMediums`)}</option>
                  {mediums.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>

                <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
                  <label className="text-sm font-medium">
                    {t("priceRange")}:
                  </label>
                  <input
                    type="number"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-20 border rounded p-1 text-sm"
                    placeholder="Min"
                  />

                  <span>-</span>
                  <input
                    type="number"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-20 border rounded p-1 text-sm"
                    placeholder="Max"
                  />
                </div>

                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                  className="border rounded p-2 text-sm sm:text-base"
                >
                  <option value="">{t("sortBy")}</option>
                  <option value="price,asc">{t("priceLowHigh")}</option>
                  <option value="price,desc">{t("priceHighLow")}</option>
                  <option value="title,asc">{t("titleAZ")}</option>
                  <option value="title,desc">{t("titleZA")}</option>
                </select>

                <button
                  onClick={() => {
                    setSelectedArtist("");
                    setSelectedMedium("");
                    setSortOption("");
                    setMinPrice("");
                    setMaxPrice("");
                  }}
                  className="px-3 py-2 border rounded bg-gray-100 hover:bg-gray-200 text-sm sm:text-base"
                >
                  {t("clearFilters")}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 p-2 sm:p-4 bg-white rounded-xl">
              {loading && (
                <>
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                </>
              )}
              {error && (
                <p className="text-center text-red-500 text-base sm:text-lg col-span-full">
                  {t("error.title")}: {error}
                </p>
              )}
              {!loading &&
                !error &&
                artworks.map(
                  ({ itemId, title, artistEn, artistKa, price, imageUrl }) => {
                    const artistName =
                      currentLang === "ka" ? artistKa : artistEn;

                    return (
                      <div
                        key={itemId}
                        className="border border-gray-200 rounded-md p-3 sm:p-4 flex flex-col items-center cursor-pointer hover-lift fade-in focus-ring"
                        onClick={() => redirectToItem(itemId)}
                        role="link"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            redirectToItem(itemId);
                          }
                        }}
                        aria-label={t("viewItem", { title })}
                      >
                        <img
                          src={imageUrl}
                          alt={title}
                          className="mb-3 w-full h-36 sm:h-48 object-cover rounded"
                          loading="lazy"
                        />
                        <h3 className="font-semibold text-base sm:text-lg text-center text-[#111618]">
                          {title}
                        </h3>
                        <p className="text-gray-600 text-sm sm:text-base">
                          {artistName}
                        </p>
                        <p className="mt-1 font-bold text-sm sm:text-base text-[#111618]">
                          ${price.toFixed(2)}
                        </p>
                      </div>
                    );
                  }
                )}
              {artworks.length === 0 && !loading && !error && (
                <div className="col-span-full">
                  <EmptyState
                    icon={
                      <svg className="mx-auto h-16 w-16 text-[#ed8b2a]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                    }
                    title={t('shop.noItems', 'No items found')}
                    description={t('shop.noItemsDesc', 'Try adjusting your filters or check back later.')}
                    action={true}
                    actionText={t('shop.clearFilters', 'Clear Filters')}
                    onAction={() => {
                      setSelectedArtist("");
                      setSelectedMedium("");
                      setSortOption("");
                      setMinPrice("");
                      setMaxPrice("");
                    }}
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
}

function redirectToItem(itemId) {
  window.location.href = `/item/get/${itemId}`;
}

export default ShopPage;
