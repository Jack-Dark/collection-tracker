import type { RowData, Cell, Row } from '@tanstack/react-table';

import type { TableFeaturesDef } from '../../Table';

export type TableCellPropsDef<TData extends RowData> = {
  cell: Cell<TableFeaturesDef, TData, unknown>;
  disableRowSelection: boolean | undefined;
  index: number;
  onCheckedChange: (checked: boolean) => void;
  row: Row<TableFeaturesDef, TData>;
  showRowSelection: boolean | undefined;
};
