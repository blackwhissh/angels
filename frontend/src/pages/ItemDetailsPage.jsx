import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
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
  const navigate = useNavigate();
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
          }).catch(err => {
            // If cart check fails due to unauthorized access, just return false
            if (err.response?.status === 401) {
              return { data: false };
            }
            throw err;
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
        // Don't treat 401 errors for cart check as page errors
        if (err.response?.status === 401 && err.config?.url?.includes('/cart/exists')) {
          setCartStatus((prev) => ({ 
            ...prev, 
            isInCart: false, 
            checking: false 
          }));
          // Still try to fetch the item data
          try {
            const itemResponse = await apiClient.get(`/item/details/${itemId}`);
            if (itemResponse.status === 200 || itemResponse.status === 201) {
              const itemData = itemResponse.data;
              artistName = currentLang === "ka" ? itemData.artistKa : itemData.artistEn;
              itemData.artist = artistName;
              setItem(itemData);
            }
          } catch (itemErr) {
            setError(itemErr.message);
          }
        } else {
          setError(err.message);
          setCartStatus((prev) => ({ ...prev, checking: false }));
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [itemId]);

  const handleCartAction = async () => {
    if (localStorage.getItem("accessToken") === null) {
      navigate("/login");
      return;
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
      // Check if the error is due to unauthorized access (401)
      if (err.response?.status === 401) {
        // Clear any stored tokens and redirect to login
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("userId");
        localStorage.removeItem("emailVerified");
        navigate("/login");
        return;
      }
      
      setCartStatus((prev) => ({
        ...prev,
        error: err.message,
        loading: false,
      }));
    }
  };

  const handleGoToCart = () => {
    if (localStorage.getItem("accessToken") === null) {
      navigate("/login");
      return;
    }
    navigate("/cart");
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
            <div className="flex gap-3">
              <div className="flex-1">
                <CartButton
                  isInCart={cartStatus.isInCart}
                  loading={cartStatus.loading}
                  checking={cartStatus.checking}
                  onClick={handleCartAction}
                  t={t}
                />
              </div>
              <button
                onClick={handleGoToCart}
                className="flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#ec8d27] hover:bg-[#d67a1f] transition-colors text-white text-sm font-medium"
                title={t("goToCart") || "Go to Cart"}
              >
                <svg 
                  className="w-4 h-4" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24" 
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m0 0h8m-8 0a2 2 0 100 4 2 2 0 000-4zm8 0a2 2 0 100 4 2 2 0 000-4z" 
                  />
                </svg>
                <span className="hidden sm:inline">{t("cart.title") || "Cart"}</span>
              </button>
            </div>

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