import { GUTTER_WIDTH, ACTIONS_WIDTH } from '../utils/columns';

export default function TableHeader({ columns, sort, onSort }) {
  const sortIndex = (key) => sort.findIndex((s) => s.key === key);

  return (
    <div className="table-header" role="row">
      <div className="cell cell-gutter" style={{ width: GUTTER_WIDTH }} aria-hidden="true" />
      {columns.map((col) => {
        const idx = sortIndex(col.key);
        const active = idx !== -1;
        const direction = active ? sort[idx].direction : null;
        return (
          <button
            key={col.key}
            className={`header-cell${active ? ' is-sorted' : ''}`}
            style={{ width: col.width }}
            onClick={(e) => onSort(col.key, e.shiftKey)}
            role="columnheader"
            aria-sort={active ? (direction === 'asc' ? 'ascending' : 'descending') : 'none'}
            title="Click to sort · Shift-click to add a secondary sort"
          >
            <span className="header-label">{col.label}</span>
            {active && (
              <span className="sort-indicator">
                {direction === 'asc' ? '▲' : '▼'}
                {sort.length > 1 && <sup className="sort-rank">{idx + 1}</sup>}
              </span>
            )}
          </button>
        );
      })}
      <div className="cell cell-actions header-cell-actions" style={{ width: ACTIONS_WIDTH }}>
        Actions
      </div>
    </div>
  );
}
