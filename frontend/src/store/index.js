import { configureStore } from '@reduxjs/toolkit';
import { insightsApi } from '../api/insightsApi';
import insightsReducer from './insightsSlice';

export const store = configureStore({
  reducer: {
    insights: insightsReducer,
    [insightsApi.reducerPath]: insightsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(insightsApi.middleware),
});
