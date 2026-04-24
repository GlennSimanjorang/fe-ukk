import React from 'react';
import { Card } from 'src/components/ui/card';

function StatCardSkeleton(): React.JSX.Element {
  return (
    <Card className="p-6 bg-white dark:bg-slate-800 border border-border dark:border-slate-700">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-32 mb-3"></div>
          <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-24 mb-2"></div>
          <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-20"></div>
        </div>
        <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-700"></div>
      </div>
    </Card>
  );
}

export default StatCardSkeleton;
