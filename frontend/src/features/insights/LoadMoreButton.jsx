import { memo } from 'react';

function LoadMoreButtonComponent({ hasMore, isLoading, onLoadMore, loadedCount, totalItems }) {
  if (!hasMore) {
    return (
      <p className="pagination-meta">
        Showing all {loadedCount} of {totalItems} insights.
      </p>
    );
  }

  return (
    <div className="load-more">
      <p className="pagination-meta">
        Loaded {loadedCount} of {totalItems} insights.
      </p>
      <button type="button" onClick={onLoadMore} disabled={isLoading}>
        {isLoading ? 'Loading...' : 'Load more'}
      </button>
    </div>
  );
}

export const LoadMoreButton = memo(LoadMoreButtonComponent);
