import { useMemo, useState } from 'react';
import { TableProvider, useTableState } from './context/TableContext';
import { useUnsavedChangesWarning } from './hooks/useUnsavedChangesWarning';
import { generateRows } from './utils/generateData';
import Toolbar from './components/Toolbar';
import DataTable from './components/DataTable';
import './styles/index.css';

const ROW_COUNT = 12000;

function TableShell() {
  const { dirtyCount, sortedRows, totalCount } = useTableState();
  useUnsavedChangesWarning(dirtyCount);

  return (
    <div className="app-shell">
      <Toolbar />
      <div className="status-line">
        <span>
          {sortedRows.length.toLocaleString()} of {totalCount.toLocaleString()} rows shown
        </span>
        <span className="status-hint">
          Click a column to sort · Shift-click to add a secondary sort · Enter to save a row · Esc to cancel
        </span>
      </div>
      <DataTable />
    </div>
  );
}

export default function App() {
  const [initialRows] = useState(() => generateRows(ROW_COUNT));

  return (
    <TableProvider initialRows={initialRows}>
      <TableShell />
    </TableProvider>
  );
}
