import { twJoin } from 'tailwind-merge';

export const tableCellClasses = twJoin(
  'text-left px-2 py-1 border-b-theme-surface-3 border-b z-0 min-h-9',
  'first:sticky first:left-0 first:z-1 first:border-r first:border-r-transparent first:group-data-overflow-x-start:border-r-theme-surface-3',
  'last:sticky last:right-0 last:z-1 last:border-l last:border-l-transparent last:group-data-overflow-x-end:border-l-theme-surface-3',
);
