const CartButton = ({ isInCart, loading, checking, onClick, t }) => (
  <button
    onClick={onClick}
    disabled={loading || checking}
    className={`rounded-full h-10 px-4 text-sm font-bold transition-colors ${
      checking ? 'bg-gray-200 cursor-wait text-[#181511]' :
      loading ? 'bg-gray-300 cursor-not-allowed text-[#181511]' : 
      isInCart ? 'bg-[#f0f3f5] hover:bg-[#d67a1f] text-white' : 
      'bg-[#ec8d27] hover:bg-[#d67a1f] text-white'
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
      t("removeFromCart")
    ) : (
      t("addToCart")
    )}
  </button>
);

export default CartButton;