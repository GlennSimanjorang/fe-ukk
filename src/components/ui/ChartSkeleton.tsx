import React from 'react';

function ChartSkeleton(): React.JSX.Element {
  return (
    <div className="w-full h-80 bg-slate-200 dark:bg-slate-700 rounded-lg animate-pulse"></div>
  );
}

export default ChartSkeleton;
