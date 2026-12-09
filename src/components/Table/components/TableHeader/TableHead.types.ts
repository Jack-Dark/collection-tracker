import type { RowData, Header } from '@tanstack/react-table';
import type { Dispatch, SetStateAction } from 'react';

import type { TableFeaturesDef } from '../../Table';
import type { TableSettingsMenuPropsDef } from '../TableSettingsMenu/TableSettingsMenu.types';

export type TableHeadPropsDef<TData extends RowData> = {
  checked: boolean;
  disableColumnSort: boolean | undefined;
  disableRowSelection: boolean | undefined;
  header: Header<TableFeaturesDef, TData, unknown>;
  indeterminate: boolean;
  index: number;
  isReorderable: boolean | undefined;
  numHeaders: number;
  setLastSelectedRowId: Dispatch<SetStateAction<string | undefined>>;
  settings: TableSettingsMenuPropsDef | undefined;
  showRowSelection: boolean | undefined;
  toggleAllRowsSelected: (event: Event) => void;
};
