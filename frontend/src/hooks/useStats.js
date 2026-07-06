import { useQuery } from '@tanstack/react-query';
import { fetchStats } from '../services/statsService.js';

export const useStats = () => useQuery({ queryKey: ['stats'], queryFn: fetchStats });
