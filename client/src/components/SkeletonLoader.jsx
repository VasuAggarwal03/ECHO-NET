import React from 'react';

const SkeletonLoader = ({ variant = 'card' }) => {
  if (variant === 'profile') {
    return (
      <div className="card flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-gray-200 animate-shimmer shrink-0"></div>
        <div className="flex-1 space-y-2 relative overflow-hidden">
          <div className="h-4 bg-gray-200 rounded w-1/3 animate-shimmer"></div>
          <div className="h-3 bg-gray-200 rounded w-1/4 animate-shimmer"></div>
        </div>
      </div>
    );
  }

  if (variant === 'list-item') {
    return (
      <div className="p-4 border-b border-gray-100 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gray-200 animate-shimmer shrink-0"></div>
        <div className="flex-1 space-y-2">
          <div className="h-3 bg-gray-200 rounded w-1/2 animate-shimmer"></div>
          <div className="h-2 bg-gray-200 rounded w-3/4 animate-shimmer"></div>
        </div>
      </div>
    );
  }

  if (variant === 'text-line') {
    return <div className="h-3 bg-gray-200 rounded w-full animate-shimmer my-2"></div>;
  }

  // default card
  return (
    <div className="card animate-shimmer border border-gray-100 shadow-sm">
      <div className="w-16 h-16 rounded-full bg-gray-200 mb-4 mx-auto"></div>
      <div className="h-5 bg-gray-200 rounded w-1/2 mx-auto mb-2"></div>
      <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto mb-4"></div>
      <div className="flex gap-2 justify-center mt-4 pt-4 border-t border-gray-100">
        <div className="h-8 bg-gray-200 rounded flex-1"></div>
        <div className="h-8 bg-gray-200 rounded w-12"></div>
      </div>
    </div>
  );
};

export default SkeletonLoader;
