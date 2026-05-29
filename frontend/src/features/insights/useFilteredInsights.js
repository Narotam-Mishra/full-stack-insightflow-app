import { useMemo } from 'react';
import { SORT_OPTIONS } from '../../constants';

function compareStrings(a, b) {
  return a.localeCompare(b, undefined, { sensitivity: 'base' });
}

function filterInsights(insights, searchTerm) {
  const normalizedSearch = searchTerm.trim().toLowerCase();
  if (!normalizedSearch) {
    return insights;
  }

  return insights.filter((insight) => {
    const haystack = `${insight.title} ${insight.content} ${insight.category}`.toLowerCase();
    return haystack.includes(normalizedSearch);
  });
}

function sortInsights(insights, sortBy) {
  const sorted = [...insights];

  switch (sortBy) {
    case SORT_OPTIONS.TITLE_ASC:
      return sorted.sort((a, b) => compareStrings(a.title, b.title));
    case SORT_OPTIONS.TITLE_DESC:
      return sorted.sort((a, b) => compareStrings(b.title, a.title));
    case SORT_OPTIONS.CONTENT_ASC:
      return sorted.sort((a, b) => compareStrings(a.content, b.content));
    case SORT_OPTIONS.CONTENT_DESC:
      return sorted.sort((a, b) => compareStrings(b.content, a.content));
    default:
      return sorted;
  }
}

export function useFilteredInsights(insights, searchTerm, sortBy) {
  return useMemo(
    () => sortInsights(filterInsights(insights, searchTerm), sortBy),
    [insights, searchTerm, sortBy],
  );
}
