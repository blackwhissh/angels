const CartButton = ({ isInCart, loading, checking, onClick, t }) => (
  <button
    onClick={onClick}
    disabled={loading || checking}
    className={`rounded-full h-10 px-4 text-sm font-bold transition-all duration-200 flex items-center justify-center gap-2 ${
      checking ? 'bg-gray-200 cursor-wait text-gray-600' :
      loading ? 'bg-gray-300 cursor-not-allowed text-gray-600' : 
      isInCart ? 'bg-red-500 hover:bg-red-600 active:bg-red-700 text-white shadow-md hover:shadow-lg' : 
      'bg-[#ec8d27] hover:bg-[#d67a1f] active:bg-[#c56a1a] text-white shadow-md hover:shadow-lg'
    }`}
  >
    {checking ? (
      <span className="flex items-center justify-center gap-2">
        <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
        {t("checking")}
      </span>
    ) : loading ? (
      <span className="flex items-center justify-center gap-2">
        <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
        {t("processing")}
      </span>
    ) : isInCart ? (
      <>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
        {t("removeFromCart")}
      </>
    ) : (
      <>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
        {t("addToCart")}
      </>
    )}
  </button>
);

export default CartButton;