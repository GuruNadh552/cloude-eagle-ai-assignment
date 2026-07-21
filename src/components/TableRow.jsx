import EditableCell from './EditableCell';
import RowActions from './RowActions';
import { useTableActions } from '../context/TableContext';

export default function TableRow({ row, columns, isEditing, isDirty, canUndo, style }) {
  const actions = useTableActions();

  return (
    <div
      className={`table-row${isEditing ? ' is-editing' : ''}${isDirty ? ' is-dirty' : ''}`}
      style={style}
      role="row"
    >
      <div className="cell cell-gutter" role="cell" aria-hidden="true">
        {isDirty && <span className="dirty-dot" title="Unsaved changes" />}
      </div>
      {columns.map((col) => (
        <div key={col.key} className="cell-wrap" style={{ width: col.width }} role="cell">
          <EditableCell
            column={col}
            value={row[col.key]}
            isEditing={isEditing}
            onChange={(val) => actions.changeField(row.id, col.key, val, col.type)}
            onCommit={() => actions.saveRow(row.id)}
            onCancel={() => actions.cancelRow(row.id)}
          />
        </div>
      ))}
      <div className="cell cell-actions" role="cell">
        <RowActions
          isEditing={isEditing}
          canUndo={canUndo}
          onEdit={() => actions.startEdit(row.id)}
          onSave={() => actions.saveRow(row.id)}
          onCancel={() => actions.cancelRow(row.id)}
          onUndo={() => actions.undoRow(row.id)}
        />
      </div>
    </div>
  );
}
