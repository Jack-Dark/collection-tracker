import type {
  DragEndEvent,
  DragMoveEvent,
  DragOverEvent,
} from '@dnd-kit/react';
import type { ColumnOrderState, RowData } from '@tanstack/react-table';

import { arrayMove } from '@dnd-kit/helpers';
import { isSortable } from '@dnd-kit/react/sortable';
import { useLayoutEffect, useRef } from 'react';

import type { UseDnDColumnsPropsDef } from './use-dnd-columns.types';

export const useDnDColumns = <TData extends RowData>(
  props: UseDnDColumnsPropsDef<TData>,
) => {
  const { columnOrderAtom, columns, handleOnColumnOrderChange, table } = props;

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

  const columnOrderAtDragStartRef = useRef<ColumnOrderState>(getColumnIds());

  const onDragEnd = (event: DragEndEvent) => {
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
      source,
      updateOnEveryChange: true,
    });
  };

  const onDragStart = () => {
    columnOrderAtDragStartRef.current = getColumnIds();
  };

  const handleDragEvent = (props: {
    source: DragMoveEvent['operation']['source'];
    /**
     * @description If `true`, will return the updated column order even if the current index matches the starting index.
     * @default false
     */
    updateOnEveryChange?: boolean;
  }) => {
    const { source, updateOnEveryChange } = props;

    if (isSortable(source)) {
      const { index, initialIndex } = source;

      if (updateOnEveryChange || initialIndex !== index) {
        const updatedColumnOrder = arrayMove(
          columnOrderAtDragStartRef.current,
          initialIndex,
          index,
        );

        table.setColumnOrder(updatedColumnOrder);

        return updatedColumnOrder;
      }
    }
  };

  useLayoutEffect(() => {
    columnOrderAtom.set(getColumnIds());
  }, [columns]);

  return {
    onDragEnd,
    onDragOver,
    onDragStart,
  };
};
