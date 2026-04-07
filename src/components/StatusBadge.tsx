import React from 'react';

type Status = 'Pending' | 'In Progress' | 'Completed';
type Priority = 'Low' | 'Medium' | 'High';

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  let colorClass = 'bg-gray-100 text-gray-800 border-gray-200';
  
  if (status === 'Pending') colorClass = 'bg-amber-50 text-amber-600 border-amber-200';
  if (status === 'In Progress') colorClass = 'bg-blue-50 text-blue-600 border-blue-200';
  if (status === 'Completed') colorClass = 'bg-emerald-50 text-emerald-600 border-emerald-200';

  return (
    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${colorClass}`}>
      {status}
    </span>
  );
};

export const PriorityBadge: React.FC<{ priority: string }> = ({ priority }) => {
  let colorClass = 'bg-gray-100 text-gray-800';
  
  if (priority === 'High') colorClass = 'bg-rose-100 text-rose-700';
  if (priority === 'Medium') colorClass = 'bg-orange-100 text-orange-700';
  if (priority === 'Low') colorClass = 'bg-sky-100 text-sky-700';

  return (
    <span className={`px-2 py-0.5 text-xs font-medium rounded ${colorClass}`}>
      {priority}
    </span>
  );
};
