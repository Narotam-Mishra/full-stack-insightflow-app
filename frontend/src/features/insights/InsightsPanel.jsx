import { memo, useCallback, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSubmitPromptMutation } from '../../api/insightsApi';
import { SORT_OPTIONS } from '../../constants';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import {
  setApiError,
  setSubmissionPending,
  setSuccessResponse,
} from '../../store/insightsSlice';
import { parseApiError } from '../../utils/parseApiError';
import { ClarificationAlert } from './ClarificationAlert';
import { ErrorAlert } from './ErrorAlert';
import { InsightControls } from './InsightControls';
import { InsightTable } from './InsightTable';
import { LoadMoreButton } from './LoadMoreButton';
import { useFilteredInsights } from './useFilteredInsights';

function InsightsPanelComponent() {
  const dispatch = useDispatch();
  const [submitPrompt, { isLoading }] = useSubmitPromptMutation();
  const { status, message, insights, pagination, apiError, lastRequest, contextId } =
    useSelector((state) => state.insights);

  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState(SORT_OPTIONS.TITLE_ASC);
  const debouncedSearch = useDebouncedValue(searchTerm);

  const filteredInsights = useFilteredInsights(insights, debouncedSearch, sortBy);

  const loadedCount = insights.length;
  const totalItems = pagination?.totalItems ?? 0;

  const handleLoadMore = useCallback(async () => {
    if (!pagination?.hasMore || !lastRequest) {
      return;
    }

    const nextPage = pagination.page + 1;
    const payload = {
      prompt: lastRequest.prompt,
      targetLanguage: lastRequest.targetLanguage,
      contextId,
      page: nextPage,
    };

    dispatch(setSubmissionPending({ ...payload, page: nextPage }));

    try {
      const response = await submitPrompt(payload).unwrap();
      dispatch(setSuccessResponse({ response, append: true }));
    } catch (error) {
      dispatch(setApiError(parseApiError(error)));
    }
  }, [contextId, dispatch, lastRequest, pagination, submitPrompt]);

  const panelContent = useMemo(() => {
    if (status === 'LOADING' && insights.length === 0) {
      return <p className="empty-state">Generating insights...</p>;
    }

    if (status === 'NEEDS_CLARIFICATION') {
      return <ClarificationAlert message={message} />;
    }

    if (status === 'ERROR' && apiError) {
      return <ErrorAlert errorCode={apiError.error} message={apiError.message} />;
    }

    if (status === 'SUCCESS') {
      return (
        <>
          <InsightControls
            searchTerm={searchTerm}
            sortBy={sortBy}
            onSearchChange={setSearchTerm}
            onSortChange={setSortBy}
          />
          <InsightTable insights={filteredInsights} />
          <LoadMoreButton
            hasMore={Boolean(pagination?.hasMore)}
            isLoading={isLoading}
            onLoadMore={handleLoadMore}
            loadedCount={loadedCount}
            totalItems={totalItems}
          />
        </>
      );
    }

    return <p className="empty-state">Submit a prompt to view AI-generated insights.</p>;
  }, [
    apiError,
    filteredInsights,
    handleLoadMore,
    insights.length,
    isLoading,
    loadedCount,
    message,
    pagination,
    searchTerm,
    sortBy,
    status,
    totalItems,
  ]);

  return (
    <section className="insights-panel card">
      <header className="panel-header">
        <h2>Insights</h2>
        {status === 'SUCCESS' && (
          <span className="status-badge success">Success</span>
        )}
      </header>
      {panelContent}
    </section>
  );
}

export const InsightsPanel = memo(InsightsPanelComponent);
