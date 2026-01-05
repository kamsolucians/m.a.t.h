import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useRequestStore } from '../store/useRequestStore';
import { RequestStatus, RequestPriority } from '../types';

export function useRequestFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { fetchRequests } = useRequestStore();

  const search = searchParams.get('search') || '';
  const status = (searchParams.get('status') as RequestStatus | 'all') || 'all';
  const priority = (searchParams.get('priority') as RequestPriority | 'all') || 'all';
  const startDate = searchParams.get('startDate') || '';
  const endDate = searchParams.get('endDate') || '';

  const setSearch = (val: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (val) newParams.set('search', val);
    else newParams.delete('search');
    setSearchParams(newParams);
  };

  const setStatus = (val: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (val && val !== 'all') newParams.set('status', val);
    else newParams.delete('status');
    setSearchParams(newParams);
  };

  const setPriority = (val: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (val && val !== 'all') newParams.set('priority', val);
    else newParams.delete('priority');
    setSearchParams(newParams);
  };

  const setDateRange = (range: { start: string; end: string }) => {
    const newParams = new URLSearchParams(searchParams);
    if (range.start) newParams.set('startDate', range.start);
    else newParams.delete('startDate');
    if (range.end) newParams.set('endDate', range.end);
    else newParams.delete('endDate');
    setSearchParams(newParams);
  };

  // Fetch requests when filters change
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRequests({
        search,
        status: status === 'all' ? undefined : status,
        priority: priority === 'all' ? undefined : priority,
        startDate,
        endDate
      });
    }, 300); // Debounce search

    return () => clearTimeout(timer);
  }, [search, status, priority, startDate, endDate, fetchRequests]);

  return {
    search,
    setSearch,
    status,
    setStatus,
    priority,
    setPriority,
    dateRange: { start: startDate, end: endDate },
    setDateRange,
  };
}
