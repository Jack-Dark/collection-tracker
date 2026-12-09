import type { Atom } from '@tanstack/react-store';
import type {
  ColumnDef,
  ColumnOrderState,
  ReactTable,
  RowData,
} from '@tanstack/react-table';

import type { TableFeaturesDef } from '../../Table';

export type UseDnDColumnsPropsDef<TData extends RowData> = {
  columnOrderAtom: Atom<ColumnOrderState>;
  columns: Readonly<ColumnDef<TableFeaturesDef, TData, unknown>[]>;
  handleOnColumnOrderChange:
    ((columnIds: ColumnOrderState) => void | Promise<void>) | undefined;
  table: ReactTable<TableFeaturesDef, TData>;
};
