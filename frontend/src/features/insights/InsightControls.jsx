import { memo } from 'react';
import { SORT_OPTIONS } from '../../constants';

function InsightControlsComponent({ searchTerm, sortBy, onSearchChange, onSortChange }) {
  return (
    <div className="insight-controls">
      <label className="field">
        <span>Search insights</span>
        <input
          type="search"
          value={searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Filter by title, content, or category"
        />
      </label>

      <label className="field">
        <span>Sort by</span>
        <select value={sortBy} onChange={(event) => onSortChange(event.target.value)}>
          <option value={SORT_OPTIONS.TITLE_ASC}>Title (A-Z)</option>
          <option value={SORT_OPTIONS.TITLE_DESC}>Title (Z-A)</option>
          <option value={SORT_OPTIONS.CONTENT_ASC}>Content (A-Z)</option>
          <option value={SORT_OPTIONS.CONTENT_DESC}>Content (Z-A)</option>
        </select>
      </label>
    </div>
  );
}

export const InsightControls = memo(InsightControlsComponent);
