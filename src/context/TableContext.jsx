import { createContext, useContext, useMemo, useReducer, useCallback } from 'react';
import { tableReducer, buildInitialState } from './tableReducer';
import { COLUMNS } from '../utils/columns';

const TableStateContext = createContext(null);
const TableDispatchContext = createContext(null);

export function TableProvider({ initialRows, children }) {
  const [state, dispatch] = useReducer(tableReducer, initialRows, buildInitialState);

  const columnsByKey = useMemo(() => {
    const map = {};
    for (const c of COLUMNS) map[c.key] = c;
    return map;
  }, []);

  // Effective row = draft if being edited, otherwise the committed row.
  const allRows = useMemo(() => {
    return state.order.map((id) => state.edits[id] ?? state.rowsById[id]);
  }, [state.order, state.rowsById, state.edits]);

  const filteredRows = useMemo(() => {
    const filterEntries = Object.entries(state.filters);
    if (filterEntries.length === 0) return allRows;
    return allRows.filter((row) =>
      filterEntries.every(([key, value]) => {
        const col = columnsByKey[key];
        const cell = row[key];
        if (col?.type === 'number') {
          const q = String(value).trim();
          const match = q.match(/^(>=|<=|>|<|=)?\s*(-?\d+(\.\d+)?)$/);
          if (!match) return true;
          const [, op = '=', numStr] = match;
          const num = Number(numStr);
          switch (op) {
            case '>': return cell > num;
            case '<': return cell < num;
            case '>=': return cell >= num;
            case '<=': return cell <= num;
            default: return cell === num;
          }
        }
        return String(cell ?? '').toLowerCase().includes(String(value).toLowerCase());
      })
    );
  }, [allRows, state.filters, columnsByKey]);

  const sortedRows = useMemo(() => {
    if (state.sort.length === 0) return filteredRows;
    const sorted = [...filteredRows];
    sorted.sort((a, b) => {
      for (const { key, direction } of state.sort) {
        const av = a[key];
        const bv = b[key];
        let cmp;
        if (typeof av === 'number' && typeof bv === 'number') {
          cmp = av - bv;
        } else {
          cmp = String(av ?? '').localeCompare(String(bv ?? ''));
        }
        if (cmp !== 0) return direction === 'asc' ? cmp : -cmp;
      }
      return 0;
    });
    return sorted;
  }, [filteredRows, state.sort]);

  const dirtyCount = useMemo(() => Object.keys(state.edits).length, [state.edits]);
  const unsavedIds = useMemo(() => new Set(Object.keys(state.edits).map(Number)), [state.edits]);
  const undoableIds = useMemo(
    () => new Set(Object.entries(state.undoStacks).filter(([, v]) => v.length > 0).map(([k]) => Number(k))),
    [state.undoStacks]
  );

  const value = useMemo(
    () => ({
      state,
      columns: COLUMNS,
      allRows,
      filteredRows,
      sortedRows,
      dirtyCount,
      unsavedIds,
      undoableIds,
      totalCount: state.order.length
    }),
    [state, allRows, filteredRows, sortedRows, dirtyCount, unsavedIds, undoableIds]
  );

  return (
    <TableStateContext.Provider value={value}>
      <TableDispatchContext.Provider value={dispatch}>
        {children}
      </TableDispatchContext.Provider>
    </TableStateContext.Provider>
  );
}

export function useTableState() {
  const ctx = useContext(TableStateContext);
  if (!ctx) throw new Error('useTableState must be used within TableProvider');
  return ctx;
}

export function useTableDispatch() {
  const ctx = useContext(TableDispatchContext);
  if (!ctx) throw new Error('useTableDispatch must be used within TableProvider');
  return ctx;
}

export function useTableActions() {
  const dispatch = useTableDispatch();
  return useMemo(
    () => ({
      startEdit: (id) => dispatch({ type: 'EDIT_START', id }),
      changeField: (id, key, value, fieldType) =>
        dispatch({ type: 'EDIT_CHANGE', id, key, value, fieldType }),
      saveRow: (id) => dispatch({ type: 'EDIT_SAVE', id }),
      cancelRow: (id) => dispatch({ type: 'EDIT_CANCEL', id }),
      undoRow: (id) => dispatch({ type: 'UNDO', id }),
      setSort: (key, multi) => dispatch({ type: 'SET_SORT', key, multi }),
      setFilter: (key, value) => dispatch({ type: 'SET_FILTER', key, value }),
      clearFilters: () => dispatch({ type: 'CLEAR_FILTERS' }),
      setPage: (page) => dispatch({ type: 'SET_PAGE', page }),
      setPageSize: (pageSize) => dispatch({ type: 'SET_PAGE_SIZE', pageSize }),
      setViewMode: (mode) => dispatch({ type: 'SET_VIEW_MODE', mode })
    }),
    [dispatch]
  );
}
