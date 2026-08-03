import React from "react";

export const Skeleton = ({ className = "", ...props }) => {
  return (
    <div
      className={`skeleton-shimmer rounded ${className}`}
      {...props}
    />
  );
};

export const TaskSkeleton = () => {
  return (
    <div className="glass rounded-xl p-4 flex items-center justify-between animate-pulse">
      <div className="flex items-center space-x-3 w-full">
        <Skeleton className="h-5 w-5 rounded" />
        <div className="space-y-2 w-2/3">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-3 w-full" />
        </div>
      </div>
      <Skeleton className="h-8 w-8 rounded-lg" />
    </div>
  );
};

export const StatsSkeleton = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {[1, 2, 3].map((i) => (
        <div key={i} className="glass rounded-xl p-5 flex flex-col space-y-3">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-8 w-1/2" />
        </div>
      ))}
    </div>
  );
};
export default Skeleton;
