import React from "react";

const DetailsSection = ({ item, t }) => (
  <div className="px-4">
    <h3 className="text-[#121517] text-lg font-bold pt-4 pb-2">{t("details")}</h3>
    <div className="grid grid-cols-[minmax(100px,20%)_1fr] gap-x-6">
      {[
        [t("artist"), item.artist],
        [t("size"), item.size],
        [t("medium"), item?.medium?.name || item?.mediumName || "-"],
        [t("date"), item.paintedDate],
      ].map(([label, value]) => (
        <div
          key={label}
          className="col-span-2 grid grid-cols-subgrid border-t border-[#dde2e4] py-3 first:border-t-0"
        >
          <p className="text-sm text-[#607c8a] py-2">{label}</p>
          <p className="text-sm text-[#121517] py-2">{value}</p>
        </div>
      ))}
    </div>
  </div>
);

export default DetailsSection;