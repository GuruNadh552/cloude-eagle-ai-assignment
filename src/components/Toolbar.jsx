import { useTableState, useTableActions } from '../context/TableContext';
import { toCSV, downloadCSV } from '../utils/csvExport';

export default function Toolbar() {
  const { state, columns, sortedRows, dirtyCount } = useTableState();
  const actions = useTableActions();

  const handleExport = () => {
    const csv = toCSV(sortedRows, columns);
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    downloadCSV(`ledger-export-${stamp}.csv`, csv);
  };

  return (
    <div className="toolbar">
      <div className="toolbar-brand">
        <span className="brand-mark" aria-hidden="true">▤</span>
        <div>
          <h1>Cloud Eagle </h1>
          <p className="toolbar-subtitle">Data Table Assignment</p>
        </div>
      </div>

      <div className="toolbar-actions">
        {dirtyCount > 0 && (
          <span className="unsaved-badge" role="status">
            <span className="dirty-dot" /> {dirtyCount} unsaved {dirtyCount === 1 ? 'row' : 'rows'}
          </span>
        )}

        <div className="segmented" role="group" aria-label="Rendering mode">
          <button
            className={state.viewMode === 'virtual' ? 'is-active' : ''}
            onClick={() => actions.setViewMode('virtual')}
          >
            Virtual scroll
          </button>
          <button
            className={state.viewMode === 'paginated' ? 'is-active' : ''}
            onClick={() => actions.setViewMode('paginated')}
          >
            Pagination
          </button>
        </div>

        <button className="primary-btn" onClick={handleExport}>
          Export CSV
        </button>
      </div>
    </div>
  );
}
