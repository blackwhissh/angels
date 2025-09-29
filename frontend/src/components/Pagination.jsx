import React from "react";

const Pagination = ({ page, setPage, totalPages, t }) => {
  return (
    <div className="flex flex-wrap justify-center items-center gap-2 p-2 sm:p-4">
      <button
        className="px-3 py-1 sm:px-4 sm:py-2 border rounded text-sm sm:text-base w-full sm:w-auto disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#ed8b2a] focus:ring-opacity-50 bg-white text-[#111618]"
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

          {Array.from({ length: 3 }, (_, index) => page - 1 + index).map(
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
        className="px-3 py-1 sm:px-4 sm:py-2 border rounded text-sm sm:text-base w-full sm:w-auto disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#ed8b2a] focus:ring-opacity-50 bg-white text-[#111618]"
        onClick={() => setPage((prev) => Math.min(prev + 1, totalPages - 1))}
        disabled={page === totalPages - 1}
        aria-label={t("nextPage")}
      >
        {t("next")}
      </button>
    </div>
  );
};

export default Pagination;
