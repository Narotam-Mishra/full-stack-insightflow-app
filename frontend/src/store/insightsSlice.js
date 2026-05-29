import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  status: null,
  message: '',
  lastRequest: null,
  contextId: null,
  insights: [],
  pagination: null,
  apiError: null,
};

const insightsSlice = createSlice({
  name: 'insights',
  initialState,
  reducers: {
    resetInsightsState: () => initialState,
    setSubmissionPending: (state, action) => {
      state.status = 'LOADING';
      state.message = '';
      state.apiError = null;
      state.lastRequest = action.payload;
      if (action.payload.page === 1) {
        state.insights = [];
        state.pagination = null;
        state.contextId = null;
      }
    },
    setSuccessResponse: (state, action) => {
      const { response, append } = action.payload;
      state.status = 'SUCCESS';
      state.message = response.message;
      state.contextId = response.contextId;
      state.pagination = response.pagination;
      state.apiError = null;
      state.insights = append
        ? [...state.insights, ...response.insights]
        : response.insights;
    },
    setClarificationResponse: (state, action) => {
      state.status = 'NEEDS_CLARIFICATION';
      state.message = action.payload.message;
      state.insights = [];
      state.pagination = null;
      state.contextId = null;
      state.apiError = null;
    },
    setApiError: (state, action) => {
      state.status = 'ERROR';
      state.apiError = action.payload;
      state.message = action.payload.message;
    },
  },
});

export const {
  resetInsightsState,
  setSubmissionPending,
  setSuccessResponse,
  setClarificationResponse,
  setApiError,
} = insightsSlice.actions;

export default insightsSlice.reducer;
