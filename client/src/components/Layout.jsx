import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import api from '../api';
import { 
  Home, Search, Users, MessageSquare, BarChart2, Video, 
  Calendar, Award, Bell, User, LogOut, Menu, X
} from 'lucide-react';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const { data } = await api.get('/notifications');
        const unread = data.filter(n => !n.isRead).length;
        setUnreadCount(unread);
      } catch (err) {
        console.error('Failed to fetch notifications count', err);
      }
    };
    if (user) fetchNotifications();
  }, [user, location.pathname]); // Refresh count on map change

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: <Home size={20} /> },
    ...(user?.role === 'student' ? [{ name: 'Discover Alumni', path: '/discover', icon: <Search size={20} /> }] : []),
    { name: 'Connections', path: '/connections', icon: <Users size={20} /> },
    { name: 'Messages', path: '/messages', icon: <MessageSquare size={20} /> },
    { name: 'Polls', path: '/polls', icon: <BarChart2 size={20} /> },
    { name: 'Live Sessions', path: '/sessions', icon: <Video size={20} /> },
    { name: 'Alumni Meets', path: '/meets', icon: <Calendar size={20} /> },
    { name: 'Awards', path: '/awards', icon: <Award size={20} /> },
    { name: 'Notifications', path: '/notifications', icon: <Bell size={20} /> },
    { name: 'My Profile', path: '/profile/me', icon: <User size={20} /> },
  ];

  const pageTitle = navLinks.find(link => location.pathname.startsWith(link.path))?.name || 'Dashboard';

  return (
    <div className="min-h-screen bg-background flex">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Fixed Left Sidebar */}
      <aside className={`fixed top-0 left-0 bottom-0 w-[240px] bg-white border-r border-borderColor z-50 flex flex-col transition-transform duration-300 lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        {/* Branding & Logo */}
        <div className="h-[64px] flex items-center justify-between px-6 border-b border-borderColor">
          <span className="text-xl font-bold text-primary tracking-tight">Echonet</span>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-textSecondary hover:text-textPrimary">
            <X size={20} />
          </button>
        </div>

        {/* User Badge Profile */}
        <div className="p-6 border-b border-borderColor flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden border border-borderColor mb-3">
            {user?.profilePic ? (
              <img src={user.profilePic} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <User size={32} className="text-gray-400" />
            )}
          </div>
          <h3 className="font-semibold text-textPrimary text-center truncate w-full">{user?.name}</h3>
          <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full mt-2 ${
            user?.role === 'alumni' ? 'bg-green-100 text-secondary' : 'bg-blue-100 text-primary'
          }`}>
            {user?.role === 'alumni' ? 'Alumni' : 'Student'}
          </span>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto custom-scrollbar py-4 px-3 flex flex-col gap-1">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              onClick={() => setIsSidebarOpen(false)}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-btn font-medium transition-all
                ${isActive 
                  ? 'bg-blue-50 text-primary border-l-4 border-primary' 
                  : 'text-textSecondary text-sm hover:bg-gray-50 hover:text-textPrimary border-l-4 border-transparent'
                }
              `}
            >
              {link.icon}
              <span className="flex-1">{link.name}</span>
              {link.path === '/notifications' && unreadCount > 0 && (
                <span className="bg-error text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          ))}
        </div>

        {/* Bottom Logout */}
        <div className="p-4 border-t border-borderColor">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 w-full text-error font-medium hover:bg-red-50 rounded-btn transition-colors text-sm"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area Container */}
      <div className="flex-1 flex flex-col lg:ml-[240px] min-w-0 transition-all">
        
        {/* Fixed Top Navbar */}
        <nav className="h-[64px] bg-white border-b border-borderColor sticky top-0 z-30 flex items-center justify-between px-6 shadow-sm">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden text-textSecondary hover:text-textPrimary"
            >
              <Menu size={24} />
            </button>
            <h1 className="text-lg font-bold text-textPrimary">{pageTitle}</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative cursor-pointer transition-transform hover:scale-105" onClick={() => navigate('/notifications')}>
              <Bell size={22} className="text-textSecondary hover:text-textPrimary" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-error text-[10px] font-bold text-white border-2 border-white">
                  {unreadCount}
                </span>
              )}
            </div>
            <div 
              className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 rounded-full py-1 px-2 transition-colors border border-transparent hover:border-gray-200"
              onClick={() => navigate('/profile/me')}
            >
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                {user?.profilePic ? (
                  <img src={user.profilePic} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-primary font-bold text-sm">
                    {user?.name?.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <span className="text-sm font-medium text-textPrimary hidden sm:block">
                {user?.name?.split(' ')[0]} {/* First name */}
              </span>
            </div>
          </div>
        </nav>

        {/* Page Content */}
        <main className="p-6 flex-1 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
