import { useCallback, useRef } from 'react';
import { FixedSizeList as List } from 'react-window';
import TableHeader from './TableHeader';
import FilterBar from './FilterBar';
import TableRow from './TableRow';
import Pagination from './Pagination';
import { useTableState, useTableActions } from '../context/TableContext';
import { ROW_HEIGHT, TOTAL_ROW_WIDTH } from '../utils/columns';

const VIEWPORT_HEIGHT = 560;

export default function DataTable() {
  const { state, columns, sortedRows, unsavedIds, undoableIds } = useTableState();
  const actions = useTableActions();
  const listRef = useRef(null);

  const handleSort = useCallback((key, shift) => actions.setSort(key, shift), [actions]);

  const isPaginated = state.viewMode === 'paginated';
  const pageStart = state.page * state.pageSize;
  const pageRows = isPaginated ? sortedRows.slice(pageStart, pageStart + state.pageSize) : sortedRows;

  const Row = useCallback(
    ({ index, style }) => {
      const row = sortedRows[index];
      return (
        <TableRow
          key={row.id}
          row={row}
          columns={columns}
          style={style}
          isEditing={unsavedIds.has(row.id)}
          isDirty={unsavedIds.has(row.id)}
          canUndo={undoableIds.has(row.id)}
        />
      );
    },
    [sortedRows, columns, unsavedIds, undoableIds]
  );

  return (
    <div className="data-table" role="table" aria-label="Employee records" style={{ minWidth: TOTAL_ROW_WIDTH }}>
      <TableHeader columns={columns} sort={state.sort} onSort={handleSort} />
      <FilterBar
        columns={columns}
        filters={state.filters}
        onFilterChange={actions.setFilter}
        onClear={actions.clearFilters}
        hasFilters={Object.keys(state.filters).length > 0}
      />

      {sortedRows.length === 0 ? (
        <div className="empty-state">
          <p>No rows match the current filters.</p>
          <button className="text-btn" onClick={actions.clearFilters}>Clear filters</button>
        </div>
      ) : isPaginated ? (
        <div className="paginated-body" style={{ height: VIEWPORT_HEIGHT }}>
          {pageRows.map((row) => (
            <TableRow
              key={row.id}
              row={row}
              columns={columns}
              isEditing={unsavedIds.has(row.id)}
              isDirty={unsavedIds.has(row.id)}
              canUndo={undoableIds.has(row.id)}
            />
          ))}
        </div>
      ) : (
        <List
          ref={listRef}
          height={VIEWPORT_HEIGHT}
          itemCount={sortedRows.length}
          itemSize={ROW_HEIGHT}
          width="100%"
          overscanCount={12}
        >
          {Row}
        </List>
      )}

      {isPaginated && (
        <Pagination
          page={state.page}
          pageSize={state.pageSize}
          total={sortedRows.length}
          onPageChange={actions.setPage}
          onPageSizeChange={actions.setPageSize}
        />
      )}
    </div>
  );
}
