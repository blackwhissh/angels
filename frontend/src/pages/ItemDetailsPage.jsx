import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorDisplay from "../components/ErrorDisplay";
import NotFound from "../components/NotFound";
import Header from "../components/Header";
import Breadcrumbs from "../components/Breadcrumbs";
import ImageSection from "../components/ImageSection";
import DetailsSection from "../components/DetailsSection";
import CartButton from "../components/CartButton";
import apiClient from "../services/apiClient";
import { useTranslation } from "react-i18next";


const ItemDetailsPage = () => {
  const { t, i18n} = useTranslation();
  const currentLang = i18n.language;
  const { itemId } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  let artistName;

  const [cartStatus, setCartStatus] = useState({
    loading: false,
    checking: true,
    error: null,
    success: false,
    isInCart: false,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        
        const [itemResponse, cartResponse] = await Promise.all([
          apiClient.get(`/item/details/${itemId}`),
          apiClient.get(`/cart/exists`, {
            params: { itemId },
          }),
        ]);
        
        if (itemResponse.status != (200 || 201)) throw new Error(t("failedToFetchItem"));
        if (itemResponse.status != (200 || 201)) throw new Error(t("failedToCheckCartStatus"));
        const itemData = itemResponse.data;
        const cartData = cartResponse.data;
        
        artistName = currentLang === "ka" ? itemData.artistKa : itemData.artistEn;
        itemData.artist = artistName;
        setItem(itemData);

        setCartStatus((prev) => ({
          ...prev,
          isInCart: cartData,
          checking: false,
        }));
      } catch (err) {
        setError(err.message);
        setCartStatus((prev) => ({ ...prev, checking: false }));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [itemId]);

  const handleCartAction = async () => {
    if (localStorage.getItem("accessToken") === null) {
      window.location.href = "/login";
    }
    setCartStatus((prev) => ({
      ...prev,
      loading: true,
      error: null,
      success: false,
    }));

    try {
      const endpoint = cartStatus.isInCart ? "remove" : "add";
      const method = cartStatus.isInCart ? "DELETE" : "POST";
      let param = "";
      if (endpoint === "remove") {
        param = `?itemId=${itemId}`;
      }
      const response = await apiClient({
        url: `/cart/${endpoint + param}`,
        method,
        headers: {
          "Content-Type": "application/json",
        },
        data: {
          itemId,
          ...(method === "POST" && {
            priceSnapshot: item.price,
            artistName: item.artistEn
          }),
        },
      });

      if (response.status != (200 || 201)) throw new Error(`Failed to ${endpoint} item`);

      setCartStatus((prev) => ({
        ...prev,
        isInCart: !prev.isInCart,
        success: true,
        loading: false,
      }));
    } catch (err) {
      setCartStatus((prev) => ({
        ...prev,
        error: err.message,
        loading: false,
      }));
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorDisplay message={error} t={t}/>;
  if (!item) return <NotFound t={t}/>;

  return (
    <div className="px-4 md:px-40 flex justify-center py-4 flex-grow">
      {/* White content container */}
      <div className="bg-white rounded-2xl shadow-lg max-w-[960px] w-full p-6 flex flex-col">
        <Breadcrumbs category={item.category} title={currentLang === 'ka' ? (item.titleKa || item.titleEn) : (item.titleEn || item.titleKa)} t={t}/>

        <ImageSection imageUrl={item.imageUrl} />

        <h1 className="text-[#121517] text-xl md:text-[22px] font-bold pt-5 pb-3 px-4">
          {currentLang === 'ka' ? (item.titleKa || item.titleEn) : (item.titleEn || item.titleKa)}
        </h1>

        <p className="text-[#121517] text-base font-normal pt-1 pb-3 px-4">
          {currentLang === 'ka' ? (item.descriptionKa || item.descriptionEn) : (item.descriptionEn || item.descriptionKa)}
        </p>

        <DetailsSection item={item} t={t} />

        <div className="px-4 pt-4 pb-2">
          <h3 className="text-[#121517] text-lg font-bold">{t("price")}</h3>
          <p className="text-[#121517] text-base font-normal pt-1">
            ${item.price.toLocaleString()}
          </p>
        </div>

        {item.itemStatus === "AVAILABLE" && (
          <div className="px-4 py-3 flex flex-col gap-2">
            <CartButton
              isInCart={cartStatus.isInCart}
              loading={cartStatus.loading}
              checking={cartStatus.checking}
              onClick={handleCartAction}
              t={t}
            />

            {cartStatus.error && (
              <p className="text-red-500 text-sm">{cartStatus.error}</p>
            )}

            {cartStatus.success && (
              <p className="text-green-500 text-sm">
                {cartStatus.isInCart
                  ? t("addedToCart")
                  : t("removedFromCart")}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
);

};

export default ItemDetailsPage;
