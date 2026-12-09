import type { RowData } from '@tanstack/react-table';

import { flexRender } from '@tanstack/react-table';

import type { TableCellPropsDef } from './TableCell.types';

import { CheckboxField } from '../../../Fields/CheckboxField';
import { tableCellClasses } from './TableCell.constants';

export const TableCell = <TData extends RowData>(
  props: TableCellPropsDef<TData>,
) => {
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
