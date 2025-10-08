import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  showSuccess,
  showError,
  NotificationContainer,
} from "../components/Notification";
import apiClient from "../services/apiClient";
import { SkeletonCartItem } from "../components/SkeletonLoader";
import EmptyState from "../components/EmptyState";

const CartPage = () => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [isNoticeChecked, setIsNoticeChecked] = useState(false);
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState({ items: [] });
  const [deliveryType, setDeliveryType] = useState("ONSITE");

  useEffect(() => {
    const fetchCartItems = async () => {
      try {
        const response = await apiClient.get("/cart");
        if (response.status !== 200 && response.status !== 201)
          throw new Error(t("failedToFetchCartItems"));

        const data = await response.data;
        setCartItems(data.items ? data : { items: data || [] });
      } catch (err) {
        setError(err.message);
        setCartItems({ items: [] });
      } finally {
        setLoading(false);
      }
    };

    fetchCartItems();
  }, [t]);

  const calculateSubtotal = () => {
    console.log(cartItems);
    return (
      cartItems.items?.reduce((sum, item) => sum + item.priceSnapshot, 0) || 0
    );
  };

  const handleRemoveItem = async (itemId) => {
    try {
      const response = await apiClient.delete(`/cart/remove`, {
        params: { itemId },
      });

      if (response.status !== 200 && response.status !== 201)
        throw new Error(t("failedToRemoveItem"));

      setCartItems((prev) => ({
        items: prev.items.filter((item) => item.itemId !== itemId),
      }));

      showSuccess(t("itemRemovedFromCart"));
    } catch (err) {
      showError(err.message);
    }
  };

  const handleCheckout = async () => {
    setCheckoutLoading(true);
    try {
      const response = await apiClient.post(
        `/order/checkout`,
        {
          items: cartItems.items.map((item) => ({
            itemId: item.itemId,
            priceSnapshot: item.priceSnapshot,
          })),
        },
        {
          params: {
            delivery: deliveryType,
          },
        }
      );

      if (response.status !== 200 && response.status !== 201) {
        console.log("error");
        throw new Error(t("checkoutFailed"));
      }
        

      const orderData = await response.data;
      showSuccess(
        <div>
          <p className="font-bold">
            {t("orderConfirmed", { orderId: orderData.orderId })}
          </p>
          <p className="text-sm">{t("thankYouPurchase")}</p>
        </div>
      );

      setCartItems({ items: [] });
      setTimeout(() => navigate("/orders"), 2000);
    } catch (err) {
      // Check if the error is related to email verification (HTTP 403 Forbidden)
      if (err.response?.status === 403) {
        // Redirect to email verification page
        navigate("/email-verification");
      } else {
        showError(
          <div>
            <p className="font-bold">{t("checkoutFailed")}</p>
            <p className="text-sm">{err.message}</p>
          </div>
        );
      }
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handleItemClick = async (itemId) => {
    try {
      navigate(`/item/get/${itemId}`)
    } catch (err) {
      showError(t("failedToFetchItemDetails"));
      console.error(err);
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-screen text-[#111618] text-base sm:text-lg">
        {t("loading")}
      </div>
    );

  if (error)
    return (
      <div className="flex justify-center items-center min-h-screen text-red-500 text-base sm:text-lg">
        {t("error.title")}: {error}
      </div>
    );

  return (
    <div className="flex flex-col flex-grow px-4 sm:px-6 md:px-8 lg:px-16">
      <NotificationContainer />

      <div className="layout-container flex h-full grow flex-col">
        <div className="flex flex-1 justify-center py-4 sm:py-6 md:py-8">
          <div className="layout-content-container flex flex-col max-w-[1200px] w-full">
            {/* White container with padding, rounded corners, and shadow */}
            <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 flex flex-col">
            <div className="flex flex-wrap justify-between gap-3 p-2 sm:p-4">
              <h1 className="text-2xl sm:text-3xl md:text-[32px] font-bold text-[#111618]">
                {t("yourCart")}
              </h1>
            </div>

            <div className="py-3">
              <div className="overflow-x-auto rounded-xl border border-[#dbe2e6] bg-white">
                <table className="w-full table-auto md:table-fixed">
                  <thead className="hidden md:table-header-group">
                    <tr className="bg-white">
                      <th className="px-5 py-3 text-left text-sm font-medium text-[#111618] w-16">
                        {t("product")}
                      </th>
                      <th className="px-5 py-3 text-left text-sm font-medium text-[#111618] w-32">
                        {t("title")}
                      </th>
                      <th className="px-5 py-3 text-left text-sm font-medium text-[#111618] w-24">
                        {t("author")}
                      </th>
                      <th className="px-5 py-3 text-left text-sm font-medium text-[#111618] w-20">
                        {t("price")}
                      </th>
                      <th className="px-5 py-3 text-left text-sm font-medium text-[#111618] w-20">
                        {t("action")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <>
                        <SkeletonCartItem />
                        <SkeletonCartItem />
                        <SkeletonCartItem />
                      </>
                    ) : cartItems.items?.length > 0 ? (
                      cartItems.items.map((item) => (
                        <tr
                          key={item.itemId}
                          className="flex flex-col md:table-row border-t border-[#dbe2e6] md:border-t-0 hover:bg-gray-50 cursor-pointer transition fade-in focus-ring"
                          onClick={() => handleItemClick(item.itemId)}
                          role="link"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              handleItemClick(item.itemId);
                            }
                          }}
                          aria-label={t("viewItemDetails", { name: currentLang === 'ka' ? (item.titleKa || item.titleEn) : (item.titleEn || item.titleKa) })}
                        >
                          <td className="flex items-center gap-3 px-4 py-2 md:h-[72px] md:table-cell">
                            <span className="md:hidden font-medium text-[#111618] text-sm">
                              {t("product")}:
                            </span>
                            <div
                              className="bg-center bg-cover rounded-full w-12 h-12 md:w-16 md:h-16 border border-gray-200"
                              style={{
                                backgroundImage: `url(${item.imageUrl})`,
                              }}
                              aria-label={t("productImage", { name: currentLang === 'ka' ? (item.titleKa || item.titleEn) : (item.titleEn || item.titleKa) })}
                            ></div>
                          </td>
                          <td className="flex flex-col gap-1 px-4 py-2 md:h-[72px] md:table-cell text-[#111618] text-sm">
                            <span className="md:hidden font-medium text-[#111618]">
                              {t("title")}: {currentLang === 'ka' ? (item.titleKa || item.titleEn) : (item.titleEn || item.titleKa)}
                            </span>
                            <span className="hidden md:block font-medium text-sm md:text-base">
                              {currentLang === 'ka' ? (item.titleKa || item.titleEn) : (item.titleEn || item.titleKa)}
                            </span>
                            {item.descriptionEn || item.descriptionKa ? (
                              <span className="text-xs md:text-sm text-[#607c8a] line-clamp-2">
                                {currentLang === 'ka' ? (item.descriptionKa || item.descriptionEn) : (item.descriptionEn || item.descriptionKa)}
                              </span>
                            ) : null}
                          </td>
                          <td className="flex items-center gap-3 px-4 py-2 md:h-[72px] md:table-cell text-[#607c8a] text-sm">
                            <span className="md:hidden font-medium text-[#111618]">
                              {t("author")}: {currentLang === 'ka' ? item.artistKa : item.artistEn}
                            </span>
                            <span className="hidden md:block font-medium">
                              {currentLang === 'ka' ? item.artistKa : item.artistEn}
                            </span>
                          </td>
                          <td className="flex items-center gap-3 px-4 py-2 md:h-[72px] md:table-cell text-[#607c8a] text-sm">
                            <span className="md:hidden font-medium text-[#111618]">
                              {t("price")}: ${item.priceSnapshot.toFixed(2)}
                            </span>
                            <span className="hidden md:block font-semibold text-lg text-[#ed8b2a]">
                              ${item.priceSnapshot.toFixed(2)}
                            </span>
                          </td>
                          <td className="flex items-center gap-3 px-4 py-2 md:h-[72px] md:table-cell">
                            <span className="md:hidden font-medium text-[#111618]">
                              {t("action")}:
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation(); // Prevent row click from triggering
                                handleRemoveItem(item.itemId);
                              }}
                              className="text-red-500 text-sm hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50 button-press focus-ring px-2 py-1 rounded hover:bg-red-50 transition-colors"
                              aria-label={t("removeItem", { name: currentLang === 'ka' ? (item.titleKa || item.titleEn) : (item.titleEn || item.titleKa) })}
                            >
                              {t("remove")}
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="py-8">
                          <EmptyState
                            title={t("yourCartIsEmpty")}
                            description={t("cart.emptyDescription", "Add some items to your cart to get started.")}
                            action={true}
                            actionText={t("cart.startShopping", "Start Shopping")}
                            onAction={() => window.location.href = "/shop"}
                          />
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="px-2 sm:px-4 py-3 bg-gray-50 rounded-lg">
              <label
                htmlFor="deliveryType"
                className="block text-sm sm:text-base font-medium text-[#111618] mb-2"
              >
                {t("selectDeliveryType")}
              </label>
              <select
                id="deliveryType"
                value={deliveryType}
                onChange={(e) => setDeliveryType(e.target.value)}
                className="border border-[#dbe2e6] rounded-md px-3 py-2 text-sm sm:text-base w-full sm:max-w-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#ed8b2a] focus:border-transparent"
                aria-describedby="deliveryTypeDescription"
              >
                <option value="ONSITE">{t("onsite")}</option>
                {/* <option value="TBILISI">{t("tbilisi")}</option>
                <option value="OUT">{t("outOfTbilisi")}</option> */}
              </select>
            </div>

            <div className="px-2 sm:px-4 py-3 bg-gray-50 rounded-lg">
              <h3 className="text-base sm:text-lg font-bold pb-3 text-[#111618]">
                {t("orderSummary")}
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between py-1">
                  <p className="text-[#607c8a] text-sm sm:text-base">
                    {t("subtotal")} ({cartItems.items?.length || 0})
                  </p>
                  <p className="text-[#111618] text-sm sm:text-base font-medium">
                    ${calculateSubtotal().toFixed(2)}
                  </p>
                </div>
                <div className="flex justify-between py-1">
                  <p className="text-[#607c8a] text-sm sm:text-base">
                    {t("shipping")}
                  </p>
                  <p className="text-[#111618] text-sm sm:text-base font-medium">
                    {deliveryType === "ONSITE"
                      ? t("free", "Free")
                      : deliveryType === "TBILISI"
                      ? "$5.00"
                      : "$10.00"}
                  </p>
                </div>
                <div className="flex justify-between py-2 border-t border-[#dbe2e6] mt-2 pt-2">
                  <p className="text-[#111618] text-sm sm:text-base font-bold">
                    {t("total")}
                  </p>
                  <p className="text-[#ed8b2a] text-lg sm:text-xl font-bold">
                    $
                    {(
                      calculateSubtotal() +
                      (deliveryType === "ONSITE"
                        ? 0
                        : deliveryType === "TBILISI"
                        ? 5
                        : 10)
                    ).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>

            <div className="px-2 sm:px-4 py-3 bg-yellow-100 border border-yellow-300 rounded-md text-yellow-900 text-sm sm:text-base mt-4">
              <strong className="block mb-2">{t("checkoutPlease")}</strong>
              <p className="mb-3">{t("checkoutNotice")}</p>
              <label
                htmlFor="checkoutNoticeCheck"
                className="flex items-center cursor-pointer select-none gap-2"
              >
                <input
                  type="checkbox"
                  id="checkoutNoticeCheck"
                  checked={isNoticeChecked}
                  onChange={(e) => setIsNoticeChecked(e.target.checked)}
                  className="mt-0.5 h-4 w-4 sm:h-5 sm:w-5"
                  aria-describedby="checkoutNoticeDescription"
                />
                <span className="text-sm sm:text-base">
                  {t("checkoutConfirmation")}
                </span>
              </label>
            </div>

            <div className="flex px-2 sm:px-4 py-3 justify-end">
              <button
                onClick={handleCheckout}
                disabled={
                  !cartItems.items?.length ||
                  checkoutLoading ||
                  !isNoticeChecked
                }
                className={`rounded-full h-10 sm:h-12 px-4 sm:px-6 text-sm sm:text-base font-bold w-full sm:w-auto flex items-center justify-center gap-2 transition-colors button-press focus-ring ${
                  !cartItems.items?.length ||
                  checkoutLoading ||
                  !isNoticeChecked
                    ? "bg-gray-300 cursor-not-allowed"
                    : "bg-[#ec8d27] hover:bg-[#d67a1f] text-white"
                }`}
                aria-label={t("checkout")}
              >
                {checkoutLoading ? (
                  <>
                    <span className="inline-block w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    {t("processing")}
                  </>
                ) : (
                  t("checkout")
                )}
              </button>
            </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;