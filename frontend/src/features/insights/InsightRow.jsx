import { memo } from 'react';

function InsightRowComponent({ insight }) {
  return (
    <tr>
      <td>{insight.title}</td>
      <td>{insight.content}</td>
      <td>{insight.category}</td>
      <td>{Math.round(insight.relevanceScore * 100)}%</td>
      <td>{insight.language}</td>
    </tr>
  );
}

export const InsightRow = memo(InsightRowComponent);
