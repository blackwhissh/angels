import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import apiClient from "../services/apiClient";
import { useTranslation } from "react-i18next";

export default function OrderItemPage() {
  const { t, i18n} = useTranslation();
  const currentLang = i18n.language;
  const { orderId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!order);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!orderId) return;

    const fetchOrder = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await apiClient.get(`/order/${orderId}`);
        setOrder(response.data);
      } catch (err) {
        setError("Failed to load order.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  if (loading) return <div className="p-6 text-gray-500">{t("loadingOrder")}</div>;
  if (error) return <div className="p-6 text-red-500">{error}</div>;
  if (!order) return null;

  const getStatusStyle = (orderStatus) => {
    switch (orderStatus) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "ACCEPTED":
        return "bg-green-100 text-green-800";
      case "REJECTED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(currentLang === 'ka' ? 'ka-GE' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateDeliveryFee = () => {
    switch (order.deliveryType) {
      case "OUT":
        return 10;
      case "TBILISI":
        return 5;
      case "ONSITE":
      default:
        return 0;
    }
  };

  const getDeliveryFeeText = () => {
    switch (order.deliveryType) {
      case "OUT":
        return t("deliveryFeeOut");
      case "TBILISI":
        return t("deliveryFeeTbilisi");
      case "ONSITE":
      default:
        return t("deliveryFeeOnsite");
    }
  };

  const calculateSubtotal = () => {
    return order.totalPrice - calculateDeliveryFee();
  };

  return (
    <div className="flex flex-col flex-grow px-4 sm:px-6 md:px-8 lg:px-16">
      <div className="layout-container flex h-full grow flex-col">
        <div className="flex flex-1 justify-center py-4 sm:py-6 md:py-8">
          <div className="layout-content-container flex flex-col max-w-[1200px] w-full">
            <div className="bg-white rounded-2xl shadow-lg p-6">
      {/* Header Section */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">{t("order")} #{order.orderId}</h2>
          <p className="text-sm text-gray-600 mt-1">
            {t("date")}: {formatDate(order.createdAt)}
          </p>
        </div>
        <div className="flex gap-2">
          <span
            className={`text-sm px-3 py-1 rounded-full font-medium ${
              order.deliveryType === "ONSITE"
                ? "bg-blue-100 text-blue-800"
                : order.deliveryType === "TBILISI"
                ? "bg-purple-100 text-purple-800"
                : "bg-gray-100 text-gray-800"
            }`}
          >
            {order.deliveryType === "ONSITE"
              ? t("onsite")
              : order.deliveryType === "TBILISI"
              ? t("tbilisi")
              : t("outOfTbilisi")}
          </span>

          <span
            className={`text-sm px-3 py-1 rounded-full font-medium ${getStatusStyle(
              order.orderStatus
            )}`}
          >
            {t(`orderStatus.${order.orderStatus}`)}
          </span>
        </div>
      </div>

      {/* Items Section */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{t("orderItems", 'Order Items')}</h3>
        <div className="space-y-4">
          {order.items.map((item, index) => {
            const artistName = currentLang === "ka" ? item.artistKa : item.artistEn;
            const itemTitle = currentLang === "ka" ? (item.titleKa || item.titleEn) : (item.titleEn || item.titleKa);
            const itemDescription = currentLang === "ka" ? (item.descriptionKa || item.descriptionEn) : (item.descriptionEn || item.descriptionKa);

            return (
              <div
                key={index}
                onClick={() => navigate(`/item/get/${item.itemId}`)}
                className="flex items-start gap-4 p-4 border rounded-xl shadow-sm bg-white hover:bg-gray-50 cursor-pointer transition-all duration-200 hover:shadow-md"
              >
                <img
                  src={item.imageUrl}
                  alt={itemTitle}
                  className="w-24 h-24 object-cover rounded-lg flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-lg text-gray-900 mb-1">{itemTitle}</h4>
                  <p className="text-sm text-gray-600 mb-2">{artistName}</p>
                  {itemDescription && (
                    <p className="text-sm text-gray-500 mb-2 line-clamp-2">{itemDescription}</p>
                  )}
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">ID: #{item.itemId}</span>
                    <span className="text-lg font-semibold text-gray-900">${item.priceSnapshot.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pricing Breakdown */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{t("orderSummary")}</h3>
        <div className="bg-gray-50 rounded-lg p-4 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-700">{t("subtotal")}:</span>
            <span className="font-medium">${calculateSubtotal().toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-700">{getDeliveryFeeText()}:</span>
            <span className="font-medium">
              {calculateDeliveryFee() > 0 ? `$${calculateDeliveryFee().toFixed(2)}` : t("free")}
            </span>
          </div>
          <div className="border-t border-gray-300 pt-3">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold text-gray-900">{t("total")}:</span>
              <span className="text-xl font-bold text-gray-900">${order.totalPrice.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      

      {/* Action Buttons */}
      <div className="space-y-3">
        {order.orderStatus === "PENDING" && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="w-full bg-red-600 text-white py-3 rounded-xl hover:bg-red-700 transition-colors font-medium"
          >
            {t("cancelOrder")}
          </button>
        )}

        {order.orderStatus === "ACCEPTED" && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-green-800">
                  {t("orderAcceptedTitle")}
                </p>
                <p className="text-sm text-green-700">
                  {t("orderAcceptedMessage")}
                </p>
              </div>
            </div>
          </div>
        )}

        <button
          className="w-full text-sm text-gray-600 hover:text-black underline transition-colors"
          onClick={() => navigate("/orders")}
        >
          {t("backToOrders")}
        </button>
      </div>


      {/* Cancel Order Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4 text-gray-900">
              {t("areYouSure")}
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              {t("thisActionCanNotBeUndone")}
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-md bg-gray-200 hover:bg-gray-300 transition-colors text-gray-700"
              >
                {t("no")}
              </button>
              <button
                onClick={async () => {
                  try {
                    await apiClient.delete(`/order/cancel/${orderId}`);
                    navigate("/orders");
                  } catch (err) {
                    setError("Failed to cancel order.");
                    console.error(err);
                  } finally {
                    setIsModalOpen(false);
                  }
                }}
                className="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 transition-colors"
              >
                {t("yesCancel")}
              </button>
            </div>
          </div>
        </div>
      )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

}
