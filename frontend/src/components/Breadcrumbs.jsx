import { Link } from "react-router-dom";

const Breadcrumbs = ({ category, title, t }) => (
  <div className="flex flex-wrap gap-2 p-4 text-base text-[#607c8a] font-medium">
    <Link to="/shop" className="hover:text-[#34b3f3] transition-colors">{t("shop.title")}</Link>
    <span>/</span>
    {category ? (
      <>
        <Link to={`/shop/${category.toLowerCase()}`} className="hover:text-[#34b3f3] transition-colors">
          {category}
        </Link>
        <span>/</span>
      </>
    ) : null}
    <span className="text-[#121517]">{title}</span>
  </div>
);

export default Breadcrumbs;