'use client';

import { flexRender, tableFeatures, useTable, type ColumnDef, type RowData } from '@tanstack/react-table';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';

// v9's core row model is always on; none of these lists sort, filter, or
// paginate client-side (pagination is server-driven via the list hooks), so
// no optional feature is enabled.
export const tableFeaturesConfig = tableFeatures({});

interface DataTableProps<TData extends RowData> {
  columns: ColumnDef<typeof tableFeaturesConfig, TData, unknown>[];
  data: TData[];
  isLoading?: boolean;
  skeletonRows?: number;
  emptyMessage?: string;
}

/**
 * Thin TanStack Table (v9) + shadcn Table wrapper — headless table logic
 * stays in @tanstack/react-table, this just renders it. Shared by the
 * guests and admins lists rather than each hand-rolling <table> markup.
 */
export function DataTable<TData extends RowData>({
  columns,
  data,
  isLoading,
  skeletonRows = 5,
  emptyMessage = 'No results found.',
}: DataTableProps<TData>) {
  const table = useTable({ features: tableFeaturesConfig, columns, data });

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className="hover:bg-transparent">
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: skeletonRows }).map((_, i) => (
              <TableRow key={i}>
                {columns.map((_, j) => (
                  <TableCell key={j}>
                    <Skeleton className="h-4 w-full" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : table.getRowModel().rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-32 text-center text-muted-foreground">
                {emptyMessage}
              </TableCell>
            </TableRow>
          ) : (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
