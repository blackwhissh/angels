import React from 'react';

// Skeleton loader for cards
export const SkeletonCard = () => (
  <div className="animate-pulse border border-gray-200 rounded-md p-3 sm:p-4 flex flex-col items-center">
    <div className="bg-gray-200 h-36 sm:h-48 w-full rounded mb-3"></div>
    <div className="bg-gray-200 h-4 w-3/4 rounded mb-2"></div>
    <div className="bg-gray-200 h-3 w-1/2 rounded mb-1"></div>
    <div className="bg-gray-200 h-4 w-1/3 rounded"></div>
  </div>
);

// Skeleton loader for cart items
export const SkeletonCartItem = () => (
  <div className="animate-pulse flex items-center gap-3 px-4 py-2 border-t border-gray-200">
    <div className="bg-gray-200 w-10 h-10 rounded-full"></div>
    <div className="flex-1">
      <div className="bg-gray-200 h-4 w-3/4 rounded mb-1"></div>
      <div className="bg-gray-200 h-3 w-1/2 rounded"></div>
    </div>
    <div className="bg-gray-200 h-4 w-16 rounded"></div>
  </div>
);

// Skeleton loader for auction cards
export const SkeletonAuctionCard = () => (
  <div className="animate-pulse bg-white rounded-lg shadow-md overflow-hidden">
    <div className="bg-gray-200 h-64"></div>
    <div className="p-6">
      <div className="bg-gray-200 h-5 w-3/4 rounded mb-2"></div>
      <div className="bg-gray-200 h-4 w-1/2 rounded mb-2"></div>
      <div className="bg-gray-200 h-3 w-full rounded mb-1"></div>
      <div className="bg-gray-200 h-3 w-2/3 rounded mb-4"></div>
      <div className="bg-gray-200 h-8 w-full rounded"></div>
    </div>
  </div>
);

// Skeleton loader for profile form
export const SkeletonForm = () => (
  <div className="animate-pulse bg-white rounded-2xl shadow-lg p-8">
    <div className="bg-gray-200 h-8 w-1/3 rounded mb-6"></div>
    <div className="space-y-4">
      <div>
        <div className="bg-gray-200 h-4 w-1/4 rounded mb-2"></div>
        <div className="bg-gray-200 h-12 w-full rounded"></div>
      </div>
      <div>
        <div className="bg-gray-200 h-4 w-1/4 rounded mb-2"></div>
        <div className="bg-gray-200 h-12 w-full rounded"></div>
      </div>
      <div>
        <div className="bg-gray-200 h-4 w-1/4 rounded mb-2"></div>
        <div className="bg-gray-200 h-12 w-full rounded"></div>
      </div>
    </div>
  </div>
);

// Skeleton loader for table rows
export const SkeletonTableRow = () => (
  <tr className="animate-pulse">
    <td className="px-4 py-3">
      <div className="bg-gray-200 h-10 w-10 rounded-full"></div>
    </td>
    <td className="px-4 py-3">
      <div className="bg-gray-200 h-4 w-3/4 rounded"></div>
    </td>
    <td className="px-4 py-3">
      <div className="bg-gray-200 h-4 w-16 rounded"></div>
    </td>
    <td className="px-4 py-3">
      <div className="bg-gray-200 h-6 w-16 rounded"></div>
    </td>
  </tr>
);

export default SkeletonCard;
