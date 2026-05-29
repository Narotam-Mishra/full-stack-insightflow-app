export function parseApiError(error) {
  if (!error) {
    return {
      error: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred.',
    };
  }

  if (error.data && typeof error.data === 'object') {
    if (error.data.detail && typeof error.data.detail === 'object') {
      return {
        error: error.data.detail.error || 'API_ERROR',
        message: error.data.detail.message || 'Request failed.',
      };
    }

    return {
      error: error.data.error || 'API_ERROR',
      message: error.data.message || 'Request failed.',
    };
  }

  return {
    error: 'NETWORK_ERROR',
    message: error.error || 'Unable to reach the server.',
  };
}
