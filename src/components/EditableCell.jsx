import { useRef, useEffect } from 'react';

export default function EditableCell({ column, value, isEditing, onChange, onCommit, onCancel }) {
  const inputRef = useRef(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      if (inputRef.current.select) inputRef.current.select();
    }
  }, [isEditing]);

  if (!isEditing || !column.editable) {
    return (
      <div className={`cell cell-${column.type}`} title={String(value ?? '')}>
        {column.type === 'select' ? <StatusBadge value={value} /> : formatDisplay(column, value)}
      </div>
    );
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onCommit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
    }
  };

  if (column.type === 'select') {
    return (
      <select
        ref={inputRef}
        className="cell-input cell-input-select"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        aria-label={`Edit ${column.label}`}
      >
        {column.options.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    );
  }

  return (
    <input
      ref={inputRef}
      className="cell-input"
      type={column.type === 'number' ? 'number' : 'text'}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={handleKeyDown}
      aria-label={`Edit ${column.label}`}
    />
  );
}

function formatDisplay(column, value) {
  if (column.type === 'number' && typeof value === 'number') {
    return value.toLocaleString('en-US');
  }
  return value;
}

function StatusBadge({ value }) {
  return <span className={`badge badge-${String(value).replace(/\s+/g, '-')}`}>{value}</span>;
}
