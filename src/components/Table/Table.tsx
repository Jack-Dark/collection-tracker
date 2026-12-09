import type {
  DragEndEvent,
  DragMoveEvent,
  DragOverEvent,
} from '@dnd-kit/react';
import type {
  Cell,
  ColumnOrderState,
  Header,
  Row,
  RowData,
  Table as TableDef,
  TableFeatures,
  TableOptions,
} from '@tanstack/react-table';
import type {
  Dispatch,
  HTMLAttributes,
  JSXElementConstructor,
  SetStateAction,
} from 'react';

import { ScrollArea } from '@base-ui/react';
import { RestrictToHorizontalAxis } from '@dnd-kit/abstract/modifiers';
import { arrayMove } from '@dnd-kit/helpers';
import { DragDropProvider } from '@dnd-kit/react';
import { isSortable, useSortable } from '@dnd-kit/react/sortable';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import { useKeyHold } from '@tanstack/react-hotkeys';
import { useLocation } from '@tanstack/react-router';
import { useCreateAtom } from '@tanstack/react-store';
import {
  columnOrderingFeature,
  columnPinningFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  coreRowModelsFeature,
  flexRender,
  metaHelper,
  rowSelectionFeature,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { twJoin, twMerge } from 'tailwind-merge';

import type { NotificationType } from '../Notifications/Notifications.types';
import type { TableActionsPropsDef } from './components/TableActions/TableActions.types';
import type { TablePaginationPropsDef } from './components/TablePagination/TablePagination.types';
import type { TableSettingsMenuPropsDef } from './components/TableSettingsMenu/TableSettingsMenu.types';

import { Button } from '../Button';
import { CheckboxField } from '../Fields/CheckboxField';
import { TableActions } from './components/TableActions';
import { TablePagination } from './components/TablePagination';
import { TableSettingsMenu } from './components/TableSettingsMenu';

const tableCellClasses = twJoin(
  'text-left px-2 py-1 border-b-theme-surface-3 border-b z-0 min-h-9',
  'first:sticky first:left-0 first:z-1 first:border-r first:border-r-transparent first:group-data-overflow-x-start:border-r-theme-surface-3',
  'last:sticky last:right-0 last:z-1 last:border-l last:border-l-transparent last:group-data-overflow-x-end:border-l-theme-surface-3',
);

const tableBaseRowClasses = 'h8 bg-theme-surface-1';
const tableHeadRowClasses = twMerge(
  tableBaseRowClasses,
  'border-b border-b-theme-surface-3',
);
const tableBodyRowClasses = twMerge(
  tableBaseRowClasses,
  'hover:bg-primary-100 dark:hover:bg-primary-950 not-last:*:border-b',
  'odd:bg-theme-surface-2',
  'data-[status="error"]:light:bg-red-100 data-[status="error"]:dark:bg-red-950 data-[status="error"]:light:hover:bg-red-200 data-[status="error"]:dark:hover:bg-red-900',
  'data-[status="warning"]:light:bg-amber-100 data-[status="warning"]:dark:bg-amber-800 data-[status="warning"]:hover:bg-amber-200 data-[status="warning"]:dark:hover:bg-amber-900',
  'data-[status="success"]:even:animate-(--animate-success-row-fade-out-even)',
  'data-[status="success"]:odd:animate-(--animate-success-row-fade-out-odd)',
);

export type AboveTableComponentDef<
  TTableFeatures extends TableFeatures,
  TData extends RowData,
> = JSXElementConstructor<{
  table: TableDef<TTableFeatures, TData>;
}>;

/** Include `data-status` in the returned props to change the row color. */
export type GetRowProps<
  TTableFeatures extends TableFeatures,
  TData extends RowData,
> = (
  row: Row<TTableFeatures, TData>,
  allRows: Row<TTableFeatures, TData>[],
) => {
  'data-status'?: NotificationType;
} & HTMLAttributes<HTMLTableRowElement>;

export type TablePropsDef<
  TTableFeatures extends TableFeatures,
  TData extends RowData,
  TSortByField extends string,
  TSortByData extends Record<any, any>,
> = Omit<TableOptions<TTableFeatures, TData>, 'features'> &
  Partial<Pick<TableOptions<TTableFeatures, TData>, 'features'>> &
  TableActionsPropsDef<TSortByField, TSortByData> & {
    AboveTableComponent?: AboveTableComponentDef<TTableFeatures, TData>;
    disableColumnSort?: boolean;
    disableRowSelection?: boolean;
    getRowProps?: GetRowProps<TTableFeatures, TData>;
    handleOnColumnOrderChange?: (
      columnIds: ColumnOrderState,
    ) => void | Promise<void>;
    pagination?: TablePaginationPropsDef;
    settings?: TableSettingsMenuPropsDef;
    showRowSelection?: boolean;
  };

export const defaultTableFeatures = tableFeatures({
  columnMeta: metaHelper<{ isReorderable?: boolean }>(),
  columnOrderingFeature,
  columnPinningFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  coreRowModelsFeature,
  rowSelectionFeature,
}) satisfies TableFeatures;

export type TableFeaturesDef = typeof defaultTableFeatures &
  Partial<TableFeatures>;

export type GetItemsInRangePropsDef<TValue extends any> = {
  currentIndex: number;
  items: TValue[];
  prevIndex: number;
};

export const getItemsInRange = <TValue extends any>(
  props: GetItemsInRangePropsDef<TValue>,
): TValue[] => {
  const { currentIndex, items, prevIndex } = props;

  const rangeStart = Math.min(prevIndex, currentIndex);
  const rangeEnd = Math.max(prevIndex, currentIndex);

  return items.slice(rangeStart, rangeEnd + 1);
};

export const Table = <
  TData extends RowData,
  TSortByField extends string,
  TSortByData extends Record<any, any>,
>({
  AboveTableComponent,
  columns,
  data,
  disableColumnSort,
  disableRowSelection,
  features,
  filters,
  getRowId = (row, index) => {
    // @ts-expect-error
    return String(row?.id || index);
  },
  getRowProps,
  handleOnColumnOrderChange,
  pagination,
  search,
  settings,
  showRowSelection,
  sort,
  ...useTableProps
}: TablePropsDef<TableFeaturesDef, TData, TSortByField, TSortByData>) => {
  const getColumnIds = () => {
    return columns.map((col) => {
      if (col.id) {
        return col.id;
      }

      if ('accessorKey' in col && typeof col.accessorKey === 'string') {
        return col.accessorKey;
      }

      throw Error('Your table column is missing an accessoryKey or ID.');
    });
  };

  const columnOrderAtom = useCreateAtom<ColumnOrderState>(getColumnIds());

  const table = useTable({
    ...useTableProps,
    atoms: {
      columnOrder: columnOrderAtom,
    },
    columns,
    data,
    enableRowSelection: showRowSelection,
    features: features || defaultTableFeatures,
    getRowId,
  });

  const isShiftHeld = useKeyHold('Shift');

  const [lastSelectedRowId, setLastSelectedRowId] = useState<
    string | undefined
  >(undefined);

  const showTableActions = !!filters || !!search || !!sort;

  const tableWrapperClasses = useMemo(() => {
    if (showTableActions && pagination) {
      return 'grid-rows-[auto_auto_1fr_auto]';
    }
    if (showTableActions) {
      return 'grid-rows-[auto_auto_1fr]';
    }
    if (pagination) {
      return 'grid-rows-[auto_1fr_auto]';
    }

    return '';
  }, [showTableActions, !!pagination]);

  const { pathname } = useLocation();

  const tableRows = table.getRowModel().rows;

  const columnOrderAtDragStartRef = useRef<ColumnOrderState>(getColumnIds());

  const handleDragEnd = (event: DragEndEvent) => {
    const { canceled, operation } = event;

    if (canceled) {
      columnOrderAtom.set(columnOrderAtDragStartRef.current);

      return;
    }

    const updatedColumnOrder = handleDragEvent({ source: operation.source });

    if (updatedColumnOrder) {
      handleOnColumnOrderChange?.(updatedColumnOrder);
    }
  };

  const onDragOver = (event: DragOverEvent) => {
    const { source } = event.operation;
    handleDragEvent({
      setOrderIfMatchesOriginalIndex: true,
      source,
    });
  };

  const onDragStart = () => {
    columnOrderAtDragStartRef.current = getColumnIds();
  };

  const handleDragEvent = ({
    setOrderIfMatchesOriginalIndex,
    source,
  }: {
    setOrderIfMatchesOriginalIndex?: boolean;
    source: DragMoveEvent['operation']['source'];
  }) => {
    if (isSortable(source)) {
      const { index, initialIndex } = source;

      if (setOrderIfMatchesOriginalIndex || initialIndex !== index) {
        let updatedColumnOrder: ColumnOrderState = [];

        table.setColumnOrder(() => {
          updatedColumnOrder = arrayMove(
            columnOrderAtDragStartRef.current,
            initialIndex,
            index,
          );

          return updatedColumnOrder;
        });

        return updatedColumnOrder;
      }
    }
  };

  useLayoutEffect(() => {
    if (table.getIsSomeRowsSelected()) {
      table.resetRowSelection();
    }
  }, [pathname]);

  useLayoutEffect(() => {
    if (table.getIsSomeRowsSelected()) {
      table.resetRowSelection();
    }
  }, [data]);

  useLayoutEffect(() => {
    columnOrderAtom.set(getColumnIds());
  }, [columns]);

  return (
    <div
      className={`grid gap-2 md:gap-4 h-full max-h-[calc(100dvh-4rem)] ${tableWrapperClasses}`}
    >
      {AboveTableComponent && <AboveTableComponent table={table} />}
      {showTableActions && (
        <TableActions filters={filters} search={search} sort={sort} />
      )}
      <div className="min-h-0 overflow-hidden">
        <ScrollArea.Root className="group h-full">
          <ScrollArea.Viewport className="h-full">
            <ScrollArea.Content className="h-full">
              <DragDropProvider
                onDragEnd={handleDragEnd}
                onDragOver={onDragOver}
                onDragStart={onDragStart}
              >
                <table className="table md:table-fixed size-full overflow-auto border-spacing-0 border-separate">
                  <thead
                    className={twMerge(
                      tableHeadRowClasses,
                      'sticky top-0 z-2 group-data-overflow-y-start:shadow-[0_0_2rem_rgba(0,0,0,.25)]',
                    )}
                  >
                    {table.getHeaderGroups().map((hg) => {
                      return (
                        <tr className={tableHeadRowClasses} key={hg.id}>
                          {hg.headers.map((header, index) => {
                            const checked = table.getIsAllRowsSelected();
                            const indeterminate = table.getIsSomeRowsSelected();

                            const toggleAllRowsSelected =
                              table.getToggleAllRowsSelectedHandler();

                            const isReorderable =
                              header.column.columnDef.meta?.isReorderable;

                            return (
                              <TableHeader
                                checked={checked}
                                disableColumnSort={disableColumnSort}
                                disableRowSelection={disableRowSelection}
                                header={header}
                                indeterminate={indeterminate}
                                index={index}
                                isReorderable={isReorderable}
                                key={header.id}
                                numHeaders={hg.headers.length}
                                setLastSelectedRowId={setLastSelectedRowId}
                                settings={settings}
                                showRowSelection={showRowSelection}
                                toggleAllRowsSelected={toggleAllRowsSelected}
                              />
                            );
                          })}
                        </tr>
                      );
                    })}
                  </thead>
                  <tbody className="overflow-auto min-h-100">
                    {tableRows.map((row) => {
                      const onCheckedChange = (checked: boolean) => {
                        const { rows } = table.getRowModel();
                        const rowId = row.id;

                        if (isShiftHeld && lastSelectedRowId) {
                          const currentIndex = row.index;
                          const prevIndex = rows.findIndex(({ id }) => {
                            return id === lastSelectedRowId;
                          });

                          const rowsToToggle = getItemsInRange({
                            currentIndex,
                            items: rows,
                            prevIndex,
                          });

                          rowsToToggle.forEach((row) => {
                            row.toggleSelected(checked);
                          });
                        } else {
                          row.toggleSelected();
                        }

                        table.setRowSelection((prevSelectedRows) => {
                          const selectedRows = {
                            ...prevSelectedRows,
                          };
                          if (checked) {
                            selectedRows[rowId] = true;
                          } else {
                            delete selectedRows[rowId];
                          }

                          return selectedRows;
                        });
                        setLastSelectedRowId(rowId);

                        // ? clears any text highlighting
                        document.getSelection()?.removeAllRanges();
                      };

                      return (
                        <tr
                          className={tableBodyRowClasses}
                          data-row-id={row.id}
                          key={row.id}
                          {...getRowProps?.(row, tableRows)}
                        >
                          {row.getVisibleCells().map((cell, index) => {
                            return (
                              <TableCell
                                cell={cell}
                                disableRowSelection={disableRowSelection}
                                index={index}
                                key={cell.id}
                                onCheckedChange={onCheckedChange}
                                row={row}
                                showRowSelection={showRowSelection}
                              />
                            );
                          })}
                        </tr>
                      );
                    })}
                    <tr data-spacer-row="" />
                  </tbody>
                </table>
              </DragDropProvider>
            </ScrollArea.Content>
          </ScrollArea.Viewport>
          <div
            className="relative z-50 group-data-overflow-y-end:h-8 group-data-overflow-y-end:shadow-[0_0_2rem_rgba(0,0,0,.25)]"
            data-scroll-bottom-shadow=""
          />
        </ScrollArea.Root>
      </div>
      {pagination && <TablePagination pagination={pagination} />}
    </div>
  );
};

type TableHeadPropsDef<TData extends RowData> = {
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

const TableHeader = <TData extends RowData>(
  props: TableHeadPropsDef<TData>,
) => {
  const {
    checked,
    disableColumnSort,
    disableRowSelection,
    header,
    indeterminate,
    index,
    isReorderable,
    numHeaders,
    setLastSelectedRowId,
    settings,
    showRowSelection,
    toggleAllRowsSelected,
  } = props;

  const { handleRef, isDragging, ref } = useSortable({
    disabled: !isReorderable || disableRowSelection,
    id: header.column.id,
    index,
    modifiers: [RestrictToHorizontalAxis],
  });

  const showSelectionCheckbox = index === 0 && showRowSelection;

  const headerContent = flexRender(
    header.column.columnDef.header,
    header.getContext(),
  );

  const renderSettings = settings && index === numHeaders - 1;

  return (
    <th
      className={twJoin(
        isDragging && 'opacity-50',
        'px-2 py-1 whitespace-nowrap md:whitespace-normal',
        renderSettings ? 'text-right' : 'text-left',
        tableCellClasses,
      )}
      colSpan={header.colSpan}
      data-column-id={header.column.id}
      ref={ref}
      style={{ width: `${header.column.getSize()}px` }}
    >
      <div className="flex items-center gap-2">
        {isReorderable && !disableColumnSort && (
          <Button
            aria-label="Reorder column"
            className={twMerge(
              'rounded-sm p-0 text-base',
              isDragging ? 'cursor-grabbing' : 'cursor-grab',
            )}
            icon={<DragIndicatorIcon fontSize="inherit" />}
            ref={handleRef}
            size="custom"
            variant="mono"
          />
        )}

        {showSelectionCheckbox && (
          <CheckboxField
            aria-label={checked ? 'Unselect all rows' : 'Select all rows'}
            checked={checked}
            disabled={disableRowSelection}
            indeterminate={indeterminate}
            onCheckedChange={(_checked, { event }) => {
              setLastSelectedRowId(undefined);
              toggleAllRowsSelected(event);
            }}
          />
        )}

        {headerContent}
      </div>

      {renderSettings && <TableSettingsMenu {...settings} />}
    </th>
  );
};

type TableCellPropsDef<TData extends RowData> = {
  cell: Cell<TableFeaturesDef, TData, unknown>;
  disableRowSelection: boolean | undefined;
  index: number;
  onCheckedChange: (checked: boolean) => void;
  row: Row<TableFeaturesDef, TData>;
  showRowSelection: boolean | undefined;
};

const TableCell = <TData extends RowData>(props: TableCellPropsDef<TData>) => {
  const {
    cell,
    disableRowSelection,
    index,
    onCheckedChange,
    row,
    showRowSelection,
  } = props;

  const { column } = cell;

  const checked = row.getIsSelected();
  const disabled = disableRowSelection || !row.getCanSelect();

  const showSelectionCheckbox = index === 0 && showRowSelection;

  const cellContent = flexRender(cell.column.columnDef.cell, cell.getContext());

  return (
    <td
      className={tableCellClasses}
      data-column-id={column.id}
      style={{ width: `${column.getSize()}px` }}
    >
      {showSelectionCheckbox ? (
        <div className="relative h-full flex items-center gap-2">
          <CheckboxField
            aria-label={checked ? 'Unselect row' : 'Select row'}
            checked={checked}
            disabled={disabled}
            onCheckedChange={onCheckedChange}
          />
          {cellContent}
        </div>
      ) : (
        cellContent
      )}
    </td>
  );
};
