import { memo } from 'react';
import { InsightRow } from './InsightRow';

function InsightTableComponent({ insights }) {
  if (insights.length === 0) {
    return <p className="empty-state">No insights match your search.</p>;
  }

  return (
    <div className="table-wrapper">
      <table className="insights-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Content</th>
            <th>Category</th>
            <th>Relevance</th>
            <th>Language</th>
          </tr>
        </thead>
        <tbody>
          {insights.map((insight) => (
            <InsightRow key={insight.id} insight={insight} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const InsightTable = memo(InsightTableComponent);
