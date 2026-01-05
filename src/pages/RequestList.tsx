import React from 'react';
import { Link } from 'react-router-dom';
import { useRequestStore } from '../store/useRequestStore';
import { useAuthStore } from '../store/useAuthStore';
import { RequestCard } from '../components/requests/RequestCard';
import { CalendarView } from '../components/requests/CalendarView';
import { BoardView } from '../components/requests/BoardView';
import { Button } from '../components/ui/Button';
import { useTranslation } from 'react-i18next';
import { Filter, Plus, List, Calendar as CalendarIcon, Download, Search, X, ChevronDown, SlidersHorizontal, LayoutDashboard, AlertCircle } from 'lucide-react';
import { exportRequestsToCSV } from '../utils/export';
import { useRequestFilters } from '../hooks/useRequestFilters';
import { RequestStatus, RequestPriority } from '../types';

export function RequestList() {
  const { requests, technicians, isLoading, error } = useRequestStore();
  const { user } = useAuthStore();
  const { t } = useTranslation();
  const [viewMode, setViewMode] = React.useState<'list' | 'board' | 'calendar'>('list');
  const [showFilters, setShowFilters] = React.useState(false);

  const {
    search, setSearch,
    status, setStatus,
    priority, setPriority,
    dateRange, setDateRange,
  } = useRequestFilters();

  const getTechnician = (id?: string) => technicians.find((t) => t.id === id);

  const clearFilters = () => {
    setSearch('');
    setStatus('all');
    setPriority('all');
    setDateRange({ start: '', end: '' });
  };

  const activeFiltersCount = [
    search,
    status !== 'all',
    priority !== 'all',
    dateRange.start,
    dateRange.end
  ].filter(Boolean).length;

  if (error) {
    return (
      <div className="flex h-96 flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 p-8 text-center dark:bg-red-900/20 dark:border-red-800 animate-in fade-in duration-500">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 mb-4">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-semibold text-red-900 dark:text-red-200">Failed to load requests</h3>
        <p className="mt-2 text-red-600 dark:text-red-300 max-w-sm">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()} className="mt-6 border-red-200 text-red-700 hover:bg-red-100 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-900/40">
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{t('app.dashboard')}</h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Manage and track all maintenance requests in one place.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 bg-white rounded-xl border border-slate-200 p-1 dark:bg-slate-800 dark:border-slate-700 shadow-sm">
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-all duration-200 ${viewMode === 'list' ? 'bg-slate-100 text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'}`}
              title="List View"
            >
              <List className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('board')}
              className={`p-2 rounded-lg transition-all duration-200 ${viewMode === 'board' ? 'bg-slate-100 text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'}`}
              title="Board View"
            >
              <LayoutDashboard className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`p-2 rounded-lg transition-all duration-200 ${viewMode === 'calendar' ? 'bg-slate-100 text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'}`}
              title="Calendar View"
            >
              <CalendarIcon className="h-4 w-4" />
            </button>
          </div>

          <Button variant="outline" onClick={() => exportRequestsToCSV(requests)} className="hidden sm:flex gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
          
          {/* Mobile Export Button */}
          <Button variant="outline" size="icon" onClick={() => exportRequestsToCSV(requests)} className="sm:hidden">
            <Download className="h-4 w-4" />
          </Button>

          <Button 
            variant="outline" 
            onClick={() => setShowFilters(!showFilters)} 
            className={`gap-2 ${showFilters || activeFiltersCount > 0 ? 'border-blue-200 bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-400' : ''}`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFiltersCount > 0 && (
              <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                {activeFiltersCount}
              </span>
            )}
          </Button>

          {user?.role === 'client' && (
            <Link to="/new-request">
              <Button className="gap-2 shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30">
                <Plus className="h-4 w-4" />
                {t('app.new_request')}
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Search and Filters Panel */}
      {showFilters && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:bg-slate-800 dark:border-slate-700 animate-in slide-in-from-top-2 duration-200">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {/* Search */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search requests..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border-slate-200 bg-slate-50 pl-10 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:ring-blue-500 transition-all duration-200 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                />
              </div>
            </div>

            {/* Status */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Status</label>
              <div className="relative">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as RequestStatus | 'all')}
                  className="w-full appearance-none rounded-xl border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:ring-blue-500 transition-all duration-200 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                >
                  <option value="all">All Status</option>
                  <option value="pending">{t('status.pending')}</option>
                  <option value="in_progress">{t('status.in_progress')}</option>
                  <option value="completed">{t('status.completed')}</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              </div>
            </div>

            {/* Priority */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Priority</label>
              <div className="relative">
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as RequestPriority | 'all')}
                  className="w-full appearance-none rounded-xl border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:ring-blue-500 transition-all duration-200 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                >
                  <option value="all">All Priority</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              </div>
            </div>

            {/* Date Range */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Date Range</label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                  className="w-full rounded-xl border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:ring-blue-500 transition-all duration-200 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                />
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                  className="w-full rounded-xl border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:ring-blue-500 transition-all duration-200 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                />
              </div>
            </div>
          </div>
          
          <div className="mt-6 flex justify-end border-t border-slate-100 pt-4 dark:border-slate-700">
             <Button variant="ghost" size="sm" onClick={clearFilters} className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20">
               <X className="h-4 w-4 mr-1" />
               Clear Filters
             </Button>
          </div>
        </div>
      )}

      {viewMode === 'list' ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {requests.map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              technician={getTechnician(request.technicianId)}
            />
          ))}
        </div>
      ) : viewMode === 'board' ? (
        <div className="h-[calc(100vh-16rem)]">
          <BoardView requests={requests} />
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:bg-slate-800 dark:border-slate-700">
          <CalendarView requests={requests} />
        </div>
      )}

      {requests.length === 0 && (
        <div className="flex h-96 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 text-center dark:bg-slate-800/50 dark:border-slate-700">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-700 mb-4">
            <Search className="h-8 w-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">No requests found</h3>
          <p className="mt-2 text-slate-500 dark:text-slate-400 max-w-sm">
            We couldn't find any requests matching your current filters. Try adjusting your search or filters.
          </p>
          {(activeFiltersCount > 0) && (
             <Button variant="outline" onClick={clearFilters} className="mt-6">
               Clear all filters
             </Button>
          )}
        </div>
      )}
    </div>
  );
}
