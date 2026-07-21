const PAGE_SIZE_OPTIONS = [25, 50, 100, 250];

export default function Pagination({ page, pageSize, total, onPageChange, onPageSizeChange }) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pageCount - 1);
  const start = total === 0 ? 0 : currentPage * pageSize + 1;
  const end = Math.min(total, (currentPage + 1) * pageSize);

  return (
    <div className="pagination-bar">
      <div className="pagination-info">
        Showing <strong>{start.toLocaleString()}</strong>–<strong>{end.toLocaleString()}</strong> of{' '}
        <strong>{total.toLocaleString()}</strong>
      </div>
      <div className="pagination-controls">
        <label className="pagination-size">
          Rows per page
          <select value={pageSize} onChange={(e) => onPageSizeChange(Number(e.target.value))}>
            {PAGE_SIZE_OPTIONS.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </label>
        <button className="icon-btn" onClick={() => onPageChange(0)} disabled={currentPage === 0} aria-label="First page">«</button>
        <button className="icon-btn" onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 0} aria-label="Previous page">‹</button>
        <span className="pagination-page">Page {currentPage + 1} of {pageCount}</span>
        <button className="icon-btn" onClick={() => onPageChange(currentPage + 1)} disabled={currentPage >= pageCount - 1} aria-label="Next page">›</button>
        <button className="icon-btn" onClick={() => onPageChange(pageCount - 1)} disabled={currentPage >= pageCount - 1} aria-label="Last page">»</button>
      </div>
    </div>
  );
}
