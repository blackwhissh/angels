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
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "accepted":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
  <div
    className="min-h-screenbg-cover bg-center flex items-center justify-center px-4 py-10"
    style={{ fontFamily: '"Plus Jakarta Sans", "Noto Sans", sans-serif' }}
  >
    <div className="w-full max-w-4xl bg-white rounded-2xl shadow-lg p-6 max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold">{t("order")} #{order.orderId}</h2>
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
            {order.orderStatus.charAt(0).toUpperCase() +
              order.orderStatus.slice(1)}
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {order.items.map((item, index) => {
  const artistName = currentLang === "ka" ? item.artistKa : item.artistEn;

  return (
    <div
      key={index}
      onClick={() => navigate(`/item/get/${item.itemId}`)}
      className="flex items-center gap-4 p-4 border rounded-xl shadow-sm bg-white hover:bg-gray-50 cursor-pointer transition"
    >
      <img
        src={item.itemImage}
        alt={item.itemName}
        className="w-20 h-20 object-cover rounded-md"
      />
      <div className="flex flex-col justify-between">
        <span className="font-semibold text-lg">{item.itemName}</span>
        <span className="text-sm text-gray-500">{artistName}</span>
        <span className="text-md font-medium">${item.priceSnapshot}</span>
      </div>
    </div>
  );
})}
      </div>

      <div className="mt-6 text-xl font-bold flex justify-between items-center">
        <span>{t("total")}:</span>
        <span>${order.totalPrice.toFixed(2)}</span>
      </div>

      <div className="mt-6 space-y-3">
  {/* <button className="w-full bg-black text-white py-3 rounded-xl hover:bg-gray-800 transition">
    {t("confirmPayment")}
  </button> */}

  {order.orderStatus === "PENDING" && (
    <button
      onClick={() => setIsModalOpen(true)}
      className="w-full bg-red-600 text-white py-3 rounded-xl hover:bg-red-700 transition"
    >
      {t("cancelOrder")}
    </button>
  )}

  <button
    className="w-full text-sm text-gray-600 hover:text-black underline transition"
    onClick={() => navigate("/orders")}
  >
    {t("backToOrders")}
  </button>
</div>


      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">
              {t("areYouSure")}
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              {t("thisActionCanNotBeUndone")}
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-md bg-gray-200 hover:bg-gray-300"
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
                className="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700"
              >
                {t("yesCancel")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  </div>
);

}
