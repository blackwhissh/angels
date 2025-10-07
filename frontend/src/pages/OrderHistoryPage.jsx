import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  showSuccess,
  showError,
  NotificationContainer,
} from "../components/Notification";
import apiClient from "../services/apiClient";
import { useTranslation } from "react-i18next";

const OrderHistoryPage = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();
  const [orderHistoryItems, setOrderHistoryItems] = useState([]);

  useEffect(() => {
    const fetchOrderHistoryItems = async () => {
      try {
        const response = await apiClient.get("/order/history", {
          params: {
            page: page,
            size: 9,
          },
        });
        if (response.status !== 200 && response.status !== 201)
          throw new Error(t("failedToFetchOrderHistoryItems"));

        const data = await response.data;
        setOrderHistoryItems(data.content || []);
        setTotalPages(data.totalPages || 1);
      } catch (err) {
        setError(err.message);
        setOrderHistoryItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOrderHistoryItems();
  }, [page, t]);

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
      <div className="layout-container flex h-full grow flex-col">
        <div className="flex flex-1 justify-center py-4 sm:py-6 md:py-8">
          <div className="layout-content-container flex flex-col max-w-[1200px] w-full">
            <NotificationContainer />
            <div className="flex flex-wrap justify-between gap-3 p-2 sm:p-4">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white min-w-[200px]">
                {t("orderHistory")}
              </h1>
            </div>

            <div className="p-2 sm:p-4 bg-white rounded-xl">
              <div className="overflow-x-auto">
          <table className="w-full table-auto md:table-fixed">
            <thead className="hidden md:table-header-group">
              <tr className="bg-white">
                <th className="px-4 py-3 text-left text-sm font-medium text-[#111618] w-14">
                  {t("product")}
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-[#111618] w-24">
                  {t("orderId")}
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-[#111618] w-20">
                  {t("total")}
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-[#111618] w-32">
                  {t("date")}
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-[#111618] w-28">
                  {t("status")}
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-[#111618] w-28">
                  {t("deliveryType")}
                </th>
              </tr>
            </thead>
            <tbody>
              {orderHistoryItems.length > 0 ? (
                orderHistoryItems.map((order) => (
                  <tr
                    key={order.orderId}
                    className="flex flex-col md:table-row border-t border-[#dde2e4] hover:bg-gray-50 cursor-pointer transition"
                    onClick={async () => {
                      try {
                        const response = await apiClient.get(`/order/${order.orderId}`);
                        if (response.status !== 200 && response.status !== 201)
                          throw new Error(t("failedToFetchOrderDetails"));

                        const orderDetails = await response.data;
                        navigate(`/orders/get/${order.orderId}`, {
                          state: { order: orderDetails },
                        });
                      } catch (err) {
                        showError(t("failedToFetchOrderDetails"));
                        console.error(err);
                      }
                    }}
                    role="link"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        e.currentTarget.click();
                      }
                    }}
                    aria-label={t("viewOrderDetails", { orderId: order.orderId })}
                  >
                    <td className="flex items-center gap-3 px-4 py-2 md:h-[72px] md:table-cell">
                      <span className="md:hidden font-medium text-[#111618] text-sm">
                        {t("product")}:
                      </span>
                      <div
                        className="bg-center bg-cover rounded-full w-10 h-10"
                        style={{
                          backgroundImage: `url(${
                            order.imageUrl || "/default.jpg"
                          })`,
                        }}
                        aria-label={t("productImage", { name: order.orderId })}
                      ></div>
                    </td>
                    <td className="flex items-center gap-3 px-4 py-2 md:h-[72px] md:table-cell text-[#111618] text-sm">
                      <span className="md:hidden font-medium text-[#111618]">
                        {t("orderId")}:
                      </span>
                      {order.orderId || "Untitled"}
                    </td>
                    <td className="flex items-center gap-3 px-4 py-2 md:h-[72px] md:table-cell text-[#607c8a] text-sm">
                      <span className="md:hidden font-medium text-[#111618]">
                        {t("total")}:
                      </span>
                      ${order.totalPrice.toFixed(2)}
                    </td>
                    <td className="flex items-center gap-3 px-4 py-2 md:h-[72px] md:table-cell text-[#607c8a] text-sm">
                      <span className="md:hidden font-medium text-[#111618]">
                        {t("date")}:
                      </span>
                      {new Date(order.date).toLocaleDateString()}
                    </td>
                    <td className="flex items-center gap-3 px-4 py-2 md:h-[72px] md:table-cell">
                      <span className="md:hidden font-medium text-[#111618]">
                        {t("status")}:
                      </span>
                      <span
                        className={`px-2 sm:px-3 py-1 text-xs sm:text-sm font-semibold rounded-full ${
                          order.orderStatus === "PENDING"
                            ? "bg-yellow-100 text-yellow-800"
                            : order.orderStatus === "ACCEPTED"
                            ? "bg-green-100 text-green-800"
                            : order.orderStatus === "REJECTED"
                            ? "bg-red-100 text-red-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {t(`orderStatus.${order.orderStatus}`)}
                      </span>
                    </td>
                    <td className="flex items-center gap-3 px-4 py-2 md:h-[72px] md:table-cell">
                      <span className="md:hidden font-medium text-[#111618]">
                        {t("deliveryType")}:
                      </span>
                      <span
                        className={`px-2 sm:px-3 py-1 text-xs sm:text-sm font-semibold rounded-full ${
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
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center py-4 text-[#607c8a] text-sm sm:text-base"
                  >
                    {loading
                      ? t("loading")
                      : error
                      ? error
                      : t("noOrderHistoryAvailable")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
              </div>
            </div>
        {totalPages > 0 && (
            <div className="flex flex-wrap justify-center items-center gap-2 p-4">
              <button
                className="px-3 py-1 sm:px-4 sm:py-2 border rounded text-sm sm:text-base w-full sm:w-auto disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#ed8b2a] focus:ring-opacity-50"
                onClick={() => setPage((prev) => Math.max(prev - 1, 0))}
                disabled={page === 0}
                aria-label={t("previousPage")}
              >
                {t("previous")}
              </button>

              {totalPages <= 5 ? (
                Array.from({ length: totalPages }, (_, index) => (
                  <button
                    key={index}
                    onClick={() => setPage(index)}
                    className={`px-3 py-1 sm:px-4 sm:py-2 border rounded text-sm sm:text-base w-full sm:w-auto ${
                      index === page
                        ? "bg-[#ed8b2a] text-white"
                        : "bg-white text-[#111618] hover:bg-gray-100"
                    } focus:outline-none focus:ring-2 focus:ring-[#ed8b2a] focus:ring-opacity-50`}
                    aria-current={index === page ? "page" : undefined}
                    aria-label={t("page", { number: index + 1 })}
                  >
                    {index + 1}
                  </button>
                ))
              ) : (
                <>
                  <button
                    onClick={() => setPage(0)}
                    className={`px-3 py-1 sm:px-4 sm:py-2 border rounded text-sm sm:text-base w-full sm:w-auto ${
                      page === 0
                        ? "bg-[#ed8b2a] text-white"
                        : "bg-white text-[#111618] hover:bg-gray-100"
                    } focus:outline-none focus:ring-2 focus:ring-[#ed8b2a] focus:ring-opacity-50`}
                    aria-current={page === 0 ? "page" : undefined}
                    aria-label={t("page", { number: 1 })}
                  >
                    1
                  </button>
                  {page > 2 && <span className="px-2 text-sm sm:text-base">...</span>}
                  {Array.from(
                    { length: 3 },
                    (_, index) => page - 1 + index
                  ).map(
                    (pageNum) =>
                      pageNum > 0 &&
                      pageNum < totalPages - 1 && (
                        <button
                          key={pageNum}
                          onClick={() => setPage(pageNum)}
                          className={`px-3 py-1 sm:px-4 sm:py-2 border rounded text-sm sm:text-base w-full sm:w-auto ${
                            pageNum === page
                              ? "bg-[#ed8b2a] text-white"
                              : "bg-white text-[#111618] hover:bg-gray-100"
                          } focus:outline-none focus:ring-2 focus:ring-[#ed8b2a] focus:ring-opacity-50`}
                          aria-current={pageNum === page ? "page" : undefined}
                          aria-label={t("page", { number: pageNum + 1 })}
                        >
                          {pageNum + 1}
                        </button>
                      )
                  )}
                  {page < totalPages - 3 && (
                    <span className="px-2 text-sm sm:text-base">...</span>
                  )}
                  <button
                    onClick={() => setPage(totalPages - 1)}
                    className={`px-3 py-1 sm:px-4 sm:py-2 border rounded text-sm sm:text-base w-full sm:w-auto ${
                      page === totalPages - 1
                        ? "bg-[#ed8b2a] text-white"
                        : "bg-white text-[#111618] hover:bg-gray-100"
                    } focus:outline-none focus:ring-2 focus:ring-[#ed8b2a] focus:ring-opacity-50`}
                    aria-current={page === totalPages - 1 ? "page" : undefined}
                    aria-label={t("page", { number: totalPages })}
                  >
                    {totalPages}
                  </button>
                </>
              )}

              <button
                className="px-3 py-1 sm:px-4 sm:py-2 border rounded text-sm sm:text-base w-full sm:w-auto disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#ed8b2a] focus:ring-opacity-50"
                onClick={() => setPage((prev) => Math.min(prev + 1, totalPages - 1))}
                disabled={page === totalPages - 1}
                aria-label={t("nextPage")}
              >
                {t("next")}
              </button>
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderHistoryPage;