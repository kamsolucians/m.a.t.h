import { useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useRequestStore } from '../store/useRequestStore';
import { RequestStatus, RequestPriority } from '../types';

export function useRequestPolling(intervalMs = 10000) {
  const { fetchRequests } = useRequestStore();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  useEffect(() => {
    const poll = () => {
      if (location.pathname === '/') {
        const search = searchParams.get('search') || undefined;
        const status = (searchParams.get('status') as RequestStatus | 'all') || undefined;
        const priority = (searchParams.get('priority') as RequestPriority | 'all') || undefined;
        const startDate = searchParams.get('startDate') || undefined;
        const endDate = searchParams.get('endDate') || undefined;

        fetchRequests({
          search,
          status: status === 'all' ? undefined : status,
          priority: priority === 'all' ? undefined : priority,
          startDate,
          endDate
        });
      } else {
        fetchRequests();
      }
    };

    const interval = setInterval(poll, intervalMs);
    return () => clearInterval(interval);
  }, [fetchRequests, searchParams, location.pathname, intervalMs]);
}
