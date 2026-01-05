import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LayoutDashboard, PlusCircle, Menu, X, LogOut, User as UserIcon, Users, Settings as SettingsIcon, Bell, Moon, Sun } from 'lucide-react';
import { clsx } from 'clsx';
import { useAuthStore } from '../../store/useAuthStore';
import { useNotificationStore } from '../../store/useNotificationStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useRequestPolling } from '../../hooks/useRequestPolling';
import { ChatWidget } from '../chat/ChatWidget';
import logo from '../../assets/logo.png';

export function Layout() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuthStore();
  const { notifications, unreadCount, fetchNotifications, markAsRead } = useNotificationStore();
  const { theme, toggleTheme } = useSettingsStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = React.useState(false);

  useRequestPolling();

  React.useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  React.useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, fetchNotifications]);

  if (!isAuthenticated) return null;

  const navigation = [
    { name: t('app.dashboard'), href: '/', icon: LayoutDashboard },
    { name: t('app.new_request'), href: '/new-request', icon: PlusCircle },
  ];

  if (user?.role === 'admin') {
    navigation.push({ name: 'Users', href: '/admin/users', icon: Users });
    navigation.push({ name: 'Settings', href: '/admin/settings', icon: SettingsIcon });
  }

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === 'en' ? 'es' : 'en');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 font-sans text-slate-900 dark:text-slate-100">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 dark:border-slate-800 transition-all duration-300">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 justify-between items-center">
            <div className="flex items-center gap-8">
              <Link to="/" className="flex flex-shrink-0 items-center gap-2 group">
                <img src={logo} alt={t('app.title')} className="h-8 w-auto transition-transform duration-300 group-hover:scale-105" />
                <span className="font-bold text-lg tracking-tight hidden md:block text-slate-900 dark:text-white">YouWare</span>
              </Link>
              <div className="hidden sm:flex sm:space-x-1">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      className={clsx(
                        'inline-flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200',
                        isActive
                          ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                      )}
                    >
                      <Icon className={clsx("mr-2 h-4 w-4", isActive ? "text-blue-600 dark:text-blue-400" : "text-slate-400 group-hover:text-slate-600")} />
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            </div>
            <div className="hidden sm:flex sm:items-center sm:gap-3">
              <button
                onClick={toggleLanguage}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
              >
                {i18n.language === 'en' ? 'ES' : 'EN'}
              </button>

              <button
                onClick={toggleTheme}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
              >
                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
              
              <div className="relative">
                <button
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                  className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900" />
                  )}
                </button>

                {isNotificationsOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsNotificationsOpen(false)} />
                    <div className="absolute right-0 mt-2 w-80 origin-top-right rounded-2xl bg-white py-2 shadow-xl ring-1 ring-black ring-opacity-5 focus:outline-none z-50 dark:bg-slate-800 dark:ring-slate-700 animate-in fade-in zoom-in-95 duration-200">
                      <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Notifications</h3>
                      </div>
                      <div className="max-h-96 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                            No new notifications
                          </div>
                        ) : (
                          notifications.map((notification) => (
                            <div 
                              key={notification.id} 
                              className={`px-4 py-3 hover:bg-slate-50 cursor-pointer transition-colors ${notification.isRead ? 'opacity-60' : ''} dark:hover:bg-slate-700/50`}
                              onClick={() => {
                                markAsRead(notification.id);
                                if (notification.link) navigate(notification.link);
                                setIsNotificationsOpen(false);
                              }}
                            >
                              <p className="text-sm font-medium text-slate-900 dark:text-white">{notification.title}</p>
                              <p className="text-xs text-slate-500 truncate dark:text-slate-400 mt-0.5">{notification.message}</p>
                              <p className="text-[10px] text-slate-400 mt-1.5 dark:text-slate-500">{new Date(notification.createdAt).toLocaleDateString()}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="flex items-center gap-3 border-l border-slate-200 pl-4 dark:border-slate-700">
                <Link to="/profile" className="flex items-center gap-3 hover:opacity-80 transition-opacity group">
                  {user?.avatar ? (
                    <img src={user.avatar} alt={user.name} className="h-9 w-9 rounded-full object-cover ring-2 ring-white dark:ring-slate-800 shadow-sm" />
                  ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 ring-2 ring-white dark:ring-slate-800">
                      <UserIcon className="h-5 w-5" />
                    </div>
                  )}
                  <div className="hidden lg:block text-left">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200 group-hover:text-blue-600 transition-colors">{user?.name}</p>
                    <p className="text-xs text-slate-500 capitalize dark:text-slate-400">{user?.role}</p>
                  </div>
                </Link>
                <button
                  onClick={handleLogout}
                  className="rounded-full p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400 transition-colors"
                  title="Sign out"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="-mr-2 flex items-center sm:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="inline-flex items-center justify-center rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 transition-colors"
              >
                {isMobileMenuOpen ? (
                  <X className="block h-6 w-6" />
                ) : (
                  <Menu className="block h-6 w-6" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        <div className={clsx(
          "sm:hidden overflow-hidden transition-all duration-300 ease-in-out",
          isMobileMenuOpen ? "max-h-screen opacity-100" : "max-h-0 opacity-0"
        )}>
          <div className="space-y-1 px-4 pb-4 pt-2 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 shadow-lg">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={clsx(
                    'flex items-center px-3 py-3 text-base font-medium rounded-lg transition-colors',
                    isActive
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                  )}
                >
                  <Icon className={clsx("mr-3 h-5 w-5", isActive ? "text-blue-600" : "text-slate-400")} />
                  {item.name}
                </Link>
              );
            })}
            <div className="border-t border-slate-100 pt-4 pb-3 dark:border-slate-800 mt-2">
              <Link to="/profile" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                <div className="flex-shrink-0">
                  {user?.avatar ? (
                    <img src={user.avatar} alt={user.name} className="h-10 w-10 rounded-full object-cover ring-2 ring-white dark:ring-slate-800" />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                      <UserIcon className="h-6 w-6" />
                    </div>
                  )}
                </div>
                <div className="ml-3">
                  <div className="text-base font-medium text-slate-800 dark:text-white">{user?.name}</div>
                  <div className="text-sm font-medium text-slate-500 dark:text-slate-400">{user?.email}</div>
                </div>
              </Link>
              <div className="mt-3 space-y-1 px-2">
                <button
                  onClick={() => {
                    toggleLanguage();
                    setIsMobileMenuOpen(false);
                  }}
                  className="block w-full px-3 py-2 text-left text-base font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-lg dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Switch to {i18n.language === 'en' ? 'Español' : 'English'}
                </button>
                <button
                  onClick={handleLogout}
                  className="block w-full px-3 py-2 text-left text-base font-medium text-red-600 hover:bg-red-50 hover:text-red-700 rounded-lg dark:text-red-400 dark:hover:bg-red-900/20"
                >
                  Sign out
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="py-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>

      <ChatWidget />
    </div>
  );
}
