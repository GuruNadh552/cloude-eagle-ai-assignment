import { GUTTER_WIDTH, ACTIONS_WIDTH } from '../utils/columns';

export default function FilterBar({ columns, filters, onFilterChange, onClear, hasFilters }) {
  return (
    <div className="filter-bar" role="row">
      <div className="cell cell-gutter" style={{ width: GUTTER_WIDTH }} aria-hidden="true" />
      {columns.map((col) => (
        <div key={col.key} className="cell-wrap" style={{ width: col.width }}>
          {col.filterable ? (
            <input
              className="filter-input"
              type="text"
              placeholder={col.type === 'number' ? 'e.g. >50000' : `Filter ${col.label.toLowerCase()}…`}
              value={filters[col.key] ?? ''}
              onChange={(e) => onFilterChange(col.key, e.target.value)}
              aria-label={`Filter ${col.label}`}
            />
          ) : (
            <span className="filter-disabled">—</span>
          )}
        </div>
      ))}
      <div className="cell cell-actions" style={{ width: ACTIONS_WIDTH }}>
        <button className="text-btn" onClick={onClear} disabled={!hasFilters}>
          Clear
        </button>
      </div>
    </div>
  );
}
