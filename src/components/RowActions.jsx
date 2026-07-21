export default function RowActions({ isEditing, canUndo, onEdit, onSave, onCancel, onUndo }) {
  if (isEditing) {
    return (
      <div className="row-actions">
        <button className="icon-btn icon-btn-save" onClick={onSave} title="Save (Enter)" aria-label="Save row">
          ✓
        </button>
        <button className="icon-btn icon-btn-cancel" onClick={onCancel} title="Cancel (Esc)" aria-label="Cancel edit">
          ✕
        </button>
      </div>
    );
  }

  return (
    <div className="row-actions">
      <button className="icon-btn" onClick={onEdit} title="Edit row" aria-label="Edit row">
        ✎
      </button>
      <button
        className="icon-btn"
        onClick={onUndo}
        disabled={!canUndo}
        title={canUndo ? 'Undo last save' : 'No previous saved version'}
        aria-label="Undo last save"
      >
        ↺
      </button>
    </div>
  );
}
