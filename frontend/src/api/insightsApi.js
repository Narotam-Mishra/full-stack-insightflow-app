import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API_BASE_URL } from '../constants';

export const insightsApi = createApi({
  reducerPath: 'insightsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
  }),
  tagTypes: ['Insights'],
  endpoints: (builder) => ({
    submitPrompt: builder.mutation({
      query: (body) => ({
        url: '/api/insights',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Insights'],
    }),
    getSupportedLanguages: builder.query({
      query: () => '/api/languages',
    }),
  }),
});

export const { useSubmitPromptMutation, useGetSupportedLanguagesQuery } = insightsApi;
