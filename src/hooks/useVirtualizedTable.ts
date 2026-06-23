import {
  useReactTable,
  getCoreRowModel,
  ColumnDef,
  SortingState,
  OnChangeFn,
  VisibilityState,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { RefObject } from 'react';

interface UseVirtualizedTableProps<TData> {
  data: TData[];
  columns: ColumnDef<TData, unknown>[];
  sorting: SortingState;
  onSortingChange: OnChangeFn<SortingState>;
  columnVisibility: VisibilityState;
  onColumnVisibilityChange: OnChangeFn<VisibilityState>;
  parentRef: RefObject<HTMLDivElement | null>;
  estimateRowHeight?: number;
}

export function useVirtualizedTable<TData>({
  data,
  columns,
  sorting,
  onSortingChange,
  columnVisibility,
  onColumnVisibilityChange,
  parentRef,
  estimateRowHeight = 44,
}: UseVirtualizedTableProps<TData>) {
  // 1. Core TanStack Table
  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnVisibility,
    },
    onSortingChange,
    onColumnVisibilityChange,
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true, // we handle sorting ourselves in useStockData
  });

  const { rows } = table.getRowModel();

  // 2. TanStack Virtualizer
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => estimateRowHeight,
    overscan: 10, // load 10 rows before/after viewport to prevent flash on fast scrolls
  });

  return {
    table,
    rowVirtualizer,
    rows,
    virtualItems: rowVirtualizer.getVirtualItems(),
    totalSize: rowVirtualizer.getTotalSize(),
  };
}
