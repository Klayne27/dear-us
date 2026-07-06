import { useQuery } from '@tanstack/react-query';
import { globalSearch } from '../services/searchService.js';

export const useSearch = (query) =>
  useQuery({
    queryKey: ['search', query],
    queryFn: () => globalSearch(query),
    enabled: query.trim().length > 1,
  });
