import React, { useEffect } from 'react';
import { useRequestStore } from '../../store/useRequestStore';
import { Link } from 'react-router-dom';
import { Users, FileText, Settings, Activity, CheckCircle, Clock, XCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function AdminDashboard() {
  const { requests, technicians, fetchRequests } = useRequestStore();
  const { t } = useTranslation();

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);
  
  const stats = [
    { name: 'Total Requests', value: requests.length, icon: FileText, href: '/', color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' },
    { name: 'Active Technicians', value: technicians.length, icon: Users, href: '/admin/users', color: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400' },
    { name: 'System Settings', value: 'Configure', icon: Settings, href: '/admin/settings', color: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400' },
  ];

  const statusCounts = {
    pending: requests.filter(r => r.status === 'pending').length,
    in_progress: requests.filter(r => r.status === 'in_progress').length,
    completed: requests.filter(r => r.status === 'completed').length,
    cancelled: requests.filter(r => r.status === 'cancelled').length,
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Admin Dashboard</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          System overview and management.
        </p>
      </div>
      
      <div className="grid gap-6 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.name} to={stat.href} className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md hover:-translate-y-1 dark:bg-slate-800 dark:border-slate-700">
              <div className="flex items-center gap-4">
                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{stat.name}</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Request Status Overview</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-yellow-200 bg-yellow-50/50 p-4 dark:bg-yellow-900/10 dark:border-yellow-800">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-yellow-100 p-2 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-yellow-900 dark:text-yellow-100">Pending</p>
                <p className="text-2xl font-bold text-yellow-700 dark:text-yellow-400">{statusCounts.pending}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 dark:bg-blue-900/10 dark:border-blue-800">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-2 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100">In Progress</p>
                <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">{statusCounts.in_progress}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-green-200 bg-green-50/50 p-4 dark:bg-green-900/10 dark:border-green-800">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-100 p-2 text-green-600 dark:bg-green-900/30 dark:text-green-400">
                <CheckCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-green-900 dark:text-green-100">Completed</p>
                <p className="text-2xl font-bold text-green-700 dark:text-green-400">{statusCounts.completed}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:bg-slate-800/50 dark:border-slate-700">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-slate-100 p-2 text-slate-600 dark:bg-slate-700 dark:text-slate-400">
                <XCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Cancelled</p>
                <p className="text-2xl font-bold text-slate-700 dark:text-slate-400">{statusCounts.cancelled}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
