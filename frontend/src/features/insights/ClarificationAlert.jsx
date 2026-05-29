import { memo } from 'react';

function ClarificationAlertComponent({ message }) {
  return (
    <div className="alert alert-warning" role="status">
      <strong>More details needed</strong>
      <p>{message}</p>
    </div>
  );
}

export const ClarificationAlert = memo(ClarificationAlertComponent);
