import React from 'react';
import {
  Table as MuiTable,
  TableProps as MuiTableProps,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TablePagination,
  TableSortLabel,
  Checkbox,
  styled,
  Box,
  TextField,
  IconButton,
  Tooltip,
} from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import { useMonitoring } from '../../providers/MonitoringProvider';

export interface Column<T> {
  id: string;
  label: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
  filterable?: boolean;
  width?: number | string;
  align?: 'left' | 'center' | 'right';
}

export interface TableProps<T> extends Omit<MuiTableProps, 'onChange'> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T) => string | number;
  selectable?: boolean;
  sortable?: boolean;
  filterable?: boolean;
  pagination?: boolean;
  pageSize?: number;
  selectedRows?: Set<string | number>;
  onSelectionChange?: (selectedIds: Set<string | number>) => void;
  onSortChange?: (sortBy: string, sortOrder: 'asc' | 'desc') => void;
  onFilterChange?: (filters: Record<string, string>) => void;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  trackingId?: string;
}

const StyledTable = styled(MuiTable)(({ theme }) => ({
  '& .MuiTableCell-head': {
    fontWeight: 600,
    backgroundColor: theme.palette.background.default,
  },
  '& .MuiTableRow-root': {
    '&:nth-of-type(even)': {
      backgroundColor: theme.palette.action.hover,
    },
  },
  '& .filter-cell': {
    padding: theme.spacing(1),
  },
}));

export function Table<T>({
  columns,
  data,
  keyExtractor,
  selectable = false,
  sortable = false,
  filterable = false,
  pagination = false,
  pageSize: initialPageSize = 10,
  selectedRows: controlledSelectedRows,
  onSelectionChange,
  onSortChange,
  onFilterChange,
  onPageChange,
  onPageSizeChange,
  trackingId,
  ...props
}: TableProps<T>) {
  const { trackEvent } = useMonitoring();
  const [page, setPage] = React.useState(0);
  const [pageSize, setPageSize] = React.useState(initialPageSize);
  const [sortBy, setSortBy] = React.useState<string | null>(null);
  const [sortOrder, setSortOrder] = React.useState<'asc' | 'desc'>('asc');
  const [filters, setFilters] = React.useState<Record<string, string>>({});
  const [selectedRows, setSelectedRows] = React.useState<Set<string | number>>(
    new Set()
  );

  const handleSort = React.useCallback(
    (columnId: string) => {
      const isAsc = sortBy === columnId && sortOrder === 'asc';
      const newOrder = isAsc ? 'desc' : 'asc';
      setSortBy(columnId);
      setSortOrder(newOrder);
      onSortChange?.(columnId, newOrder);

      if (trackingId) {
        trackEvent('table_sort', {
          tableId: trackingId,
          columnId,
          order: newOrder,
        });
      }
    },
    [sortBy, sortOrder, onSortChange, trackEvent, trackingId]
  );

  const handleFilter = React.useCallback(
    (columnId: string, value: string) => {
      const newFilters = { ...filters, [columnId]: value };
      setFilters(newFilters);
      onFilterChange?.(newFilters);

      if (trackingId) {
        trackEvent('table_filter', {
          tableId: trackingId,
          columnId,
          value,
        });
      }
    },
    [filters, onFilterChange, trackEvent, trackingId]
  );

  const handlePageChange = React.useCallback(
    (event: unknown, newPage: number) => {
      setPage(newPage);
      onPageChange?.(newPage);

      if (trackingId) {
        trackEvent('table_page_change', {
          tableId: trackingId,
          page: newPage,
        });
      }
    },
    [onPageChange, trackEvent, trackingId]
  );

  const handlePageSizeChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const newPageSize = parseInt(event.target.value, 10);
      setPageSize(newPageSize);
      setPage(0);
      onPageSizeChange?.(newPageSize);

      if (trackingId) {
        trackEvent('table_page_size_change', {
          tableId: trackingId,
          pageSize: newPageSize,
        });
      }
    },
    [onPageSizeChange, trackEvent, trackingId]
  );

  const handleSelectAll = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const newSelected = event.target.checked
        ? new Set(data.map(keyExtractor))
        : new Set<string | number>();

      if (controlledSelectedRows === undefined) {
        setSelectedRows(newSelected);
      }
      onSelectionChange?.(newSelected);

      if (trackingId) {
        trackEvent('table_select_all', {
          tableId: trackingId,
          selected: event.target.checked,
        });
      }
    },
    [data, keyExtractor, controlledSelectedRows, onSelectionChange, trackEvent, trackingId]
  );

  const handleSelectRow = React.useCallback(
    (id: string | number) => {
      const newSelected = new Set(
        controlledSelectedRows === undefined ? selectedRows : controlledSelectedRows
      );

      if (newSelected.has(id)) {
        newSelected.delete(id);
      } else {
        newSelected.add(id);
      }

      if (controlledSelectedRows === undefined) {
        setSelectedRows(newSelected);
      }
      onSelectionChange?.(newSelected);

      if (trackingId) {
        trackEvent('table_select_row', {
          tableId: trackingId,
          rowId: id,
          selected: newSelected.has(id),
        });
      }
    },
    [
      controlledSelectedRows,
      selectedRows,
      onSelectionChange,
      trackEvent,
      trackingId,
    ]
  );

  const currentSelectedRows =
    controlledSelectedRows === undefined ? selectedRows : controlledSelectedRows;

  const displayData = React.useMemo(() => {
    if (pagination) {
      return data.slice(page * pageSize, (page + 1) * pageSize);
    }
    return data;
  }, [data, pagination, page, pageSize]);

  return (
    <Box sx={{ width: '100%', overflow: 'auto' }}>
      <StyledTable {...props}>
        <TableHead>
          <TableRow>
            {selectable && (
              <TableCell padding="checkbox">
                <Checkbox
                  indeterminate={
                    currentSelectedRows.size > 0 &&
                    currentSelectedRows.size < data.length
                  }
                  checked={
                    data.length > 0 &&
                    currentSelectedRows.size === data.length
                  }
                  onChange={handleSelectAll}
                />
              </TableCell>
            )}
            {columns.map((column) => (
              <TableCell
                key={column.id}
                align={column.align}
                style={{ width: column.width }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {sortable && column.sortable !== false ? (
                    <TableSortLabel
                      active={sortBy === column.id}
                      direction={sortBy === column.id ? sortOrder : 'asc'}
                      onClick={() => handleSort(column.id)}
                    >
                      {column.label}
                    </TableSortLabel>
                  ) : (
                    column.label
                  )}
                  {filterable && column.filterable !== false && (
                    <Tooltip title="Filter">
                      <IconButton
                        size="small"
                        onClick={() => {
                          // Implement filter dialog/popover
                        }}
                      >
                        <FilterListIcon />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              </TableCell>
            ))}
          </TableRow>
          {filterable && (
            <TableRow>
              {selectable && <TableCell className="filter-cell" />}
              {columns.map((column) => (
                <TableCell key={column.id} className="filter-cell">
                  {column.filterable !== false && (
                    <TextField
                      size="small"
                      placeholder={`Filter ${column.label}`}
                      value={filters[column.id] || ''}
                      onChange={(e) => handleFilter(column.id, e.target.value)}
                      fullWidth
                    />
                  )}
                </TableCell>
              ))}
            </TableRow>
          )}
        </TableHead>
        <TableBody>
          {displayData.map((row) => {
            const id = keyExtractor(row);
            return (
              <TableRow
                key={id}
                selected={currentSelectedRows.has(id)}
                hover
              >
                {selectable && (
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={currentSelectedRows.has(id)}
                      onChange={() => handleSelectRow(id)}
                    />
                  </TableCell>
                )}
                {columns.map((column) => (
                  <TableCell key={column.id} align={column.align}>
                    {column.render ? column.render(row) : (row as any)[column.id]}
                  </TableCell>
                ))}
              </TableRow>
            );
          })}
        </TableBody>
      </StyledTable>
      {pagination && (
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50]}
          component="div"
          count={data.length}
          rowsPerPage={pageSize}
          page={page}
          onPageChange={handlePageChange}
          onRowsPerPageChange={handlePageSizeChange}
        />
      )}
    </Box>
  );
} 