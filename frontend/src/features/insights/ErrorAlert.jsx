import { memo } from 'react';

function ErrorAlertComponent({ errorCode, message }) {
  return (
    <div className="alert alert-error" role="alert">
      <strong>{errorCode}</strong>
      <p>{message}</p>
    </div>
  );
}

export const ErrorAlert = memo(ErrorAlertComponent);
