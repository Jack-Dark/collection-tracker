import type { RowData } from '@tanstack/react-table';

import { RestrictToHorizontalAxis } from '@dnd-kit/abstract/modifiers';
import { useSortable } from '@dnd-kit/react/sortable';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import { flexRender } from '@tanstack/react-table';
import { twJoin, twMerge } from 'tailwind-merge';

import type { TableHeadPropsDef } from './TableHead.types';

import { Button } from '../../../Button';
import { CheckboxField } from '../../../Fields/CheckboxField';
import { tableCellClasses } from '../TableCell/TableCell.constants';
import { TableSettingsMenu } from '../TableSettingsMenu';

export const TableHeader = <TData extends RowData>(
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

  const showReorderIcon = isReorderable && !disableColumnSort;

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
      <div
        className={twJoin(
          'grid items-center gap-2',
          showSelectionCheckbox && 'grid-cols-[auto_1fr]',
        )}
      >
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
        <div
          className={twJoin(
            'grid items-center gap-2',
            showReorderIcon && 'grid-cols-[auto_1fr]',
          )}
        >
          {showReorderIcon && (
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

          {headerContent}
        </div>
      </div>

      {renderSettings && <TableSettingsMenu {...settings} />}
    </th>
  );
};
