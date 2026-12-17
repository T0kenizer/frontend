'use client';

import { Button } from '@components/ui/button';
import { Skeleton } from '@components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@components/ui/table';
import {
  type ColumnDef,
  createColumnHelper,
  functionalUpdate,
  type OnChangeFn,
  type RowData,
  rowSortingFeature,
  type SortingState,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';
import { type ListSort, SortOrder } from '@tokenizer/shared/types';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import * as React from 'react';

type DataTableColumnMeta = {
  headerClassName?: string;
  cellClassName?: string;
  skeleton?: React.ReactNode;
};

const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  columnMeta: {} as DataTableColumnMeta,
});

type DataTableFeatures = typeof dataTableFeatures;

export type DataTableColumnDef<TData extends RowData> = ColumnDef<
  DataTableFeatures,
  TData,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any
>;

export const createDataTableColumnHelper = <TData extends RowData>() =>
  createColumnHelper<DataTableFeatures, TData>();

const NO_DATA: never[] = [];
const NO_SORTING: SortingState = [];

const toSortingState = (sorting: Nullish<ListSort>): SortingState =>
  sorting
    ? [{ id: sorting.sort, desc: sorting.order === SortOrder.Desc }]
    : NO_SORTING;

const ARIA_SORT = { asc: 'ascending', desc: 'descending' } as const;

export type DataTableProps<
  TData extends RowData,
  TSort extends string = string,
> = Omit<React.ComponentProps<typeof Table>, 'children'> & {
  columns: DataTableColumnDef<TData>[];
  data: Optional<TData[]>;
  getRowId?: (row: TData, index: number) => string;
  loading?: boolean;
  skeletonRows?: number;
  rowClassName?: string;
  sorting?: Nullable<ListSort<TSort>>;
  onSortingChange?: (sorting: ListSort<TSort>) => void;
  renderRow?: (
    row: TData,
    props: React.ComponentProps<typeof TableRow>,
  ) => React.ReactNode;
};

const defaultRenderRow = (
  _row: unknown,
  props: React.ComponentProps<typeof TableRow>,
) => <TableRow {...props} />;

export const DataTable = <
  TData extends RowData,
  TSort extends string = string,
>({
  columns,
  data,
  getRowId,
  loading = false,
  skeletonRows = 3,
  rowClassName,
  sorting,
  onSortingChange,
  renderRow = defaultRenderRow,
  ...props
}: DataTableProps<TData, TSort>) => {
  const sortingState = toSortingState(sorting);
  const handleSortingChange: OnChangeFn<SortingState> = (updater) => {
    const [next] = functionalUpdate(updater, sortingState);
    if (next) {
      onSortingChange?.({
        sort: next.id as TSort,
        order: next.desc ? SortOrder.Desc : SortOrder.Asc,
      });
    }
  };

  const table = useTable({
    features: dataTableFeatures,
    columns,
    data: data ?? NO_DATA,
    getRowId,
    defaultColumn: { enableSorting: false },
    enableSorting: !!onSortingChange,
    manualSorting: true,
    enableMultiSort: false,
    enableSortingRemoval: false,
    state: { sorting: sortingState },
    onSortingChange: handleSortingChange,
  });

  const leafColumns = table.getAllLeafColumns();

  return (
    <Table aria-busy={loading || undefined} {...props}>
      <TableHeader>
        {table.getHeaderGroups().map((group) => (
          <TableRow key={group.id} className={rowClassName}>
            {group.headers.map((header) => {
              const sortable =
                !header.isPlaceholder && header.column.getCanSort();
              const sorted = header.column.getIsSorted();

              return (
                <TableHead
                  key={header.id}
                  scope="col"
                  colSpan={header.colSpan}
                  aria-sort={
                    sortable ? (sorted ? ARIA_SORT[sorted] : 'none') : undefined
                  }
                  className={header.column.columnDef.meta?.headerClassName}
                >
                  {header.isPlaceholder ? null : sortable ? (
                    <Button
                      variant="ghost"
                      size="xs"
                      className="-ml-2 font-medium"
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      <table.FlexRender header={header} />
                      {sorted === 'asc' ? (
                        <ArrowUp data-icon="inline-end" aria-hidden />
                      ) : sorted === 'desc' ? (
                        <ArrowDown data-icon="inline-end" aria-hidden />
                      ) : (
                        <ArrowUpDown
                          data-icon="inline-end"
                          aria-hidden
                          className="opacity-40"
                        />
                      )}
                    </Button>
                  ) : (
                    <table.FlexRender header={header} />
                  )}
                </TableHead>
              );
            })}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {loading
          ? Array.from({ length: skeletonRows }, (_, index) => (
              <TableRow key={index} className={rowClassName}>
                {leafColumns.map((column) => (
                  <TableCell
                    key={column.id}
                    className={column.columnDef.meta?.cellClassName}
                  >
                    {column.columnDef.meta?.skeleton ?? (
                      <Skeleton className="h-3.5 w-20" />
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))
          : table.getRowModel().rows.map((row) => (
              <React.Fragment key={row.id}>
                {renderRow(row.original, {
                  className: rowClassName,
                  children: row.getAllCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cell.column.columnDef.meta?.cellClassName}
                    >
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  )),
                })}
              </React.Fragment>
            ))}
      </TableBody>
    </Table>
  );
};
