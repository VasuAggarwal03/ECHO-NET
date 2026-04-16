import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import api from '../api';
import { 
  Users, Clock, BarChart2, Video, 
  Search, PlusCircle, ArrowRight, Bell
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const StatSkeleton = () => (
  <div className="card animate-pulse">
    <div className="w-12 h-12 bg-gray-200 rounded-full mb-4"></div>
    <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    connections: 0,
    requests: 0,
    polls: 0,
    sessions: 0
  });
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Fire all queries simultaneously
        const [connRes, reqRes, pollsRes, sessRes, notifRes] = await Promise.all([
          api.get('/connections/my-connections'),
          api.get('/connections/pending'),
          api.get('/polls'),
          api.get('/sessions'),
          api.get('/notifications')
        ]);

        setStats({
          connections: connRes.data.length,
          requests: reqRes.data.length,
          polls: pollsRes.data.length,
          sessions: sessRes.data.length
        });
        
        // Pick top 5 notifications
        setActivities(notifRes.data.slice(0, 5));
      } catch (err) {
        console.error("Error fetching dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    
    if(user) fetchDashboardData();
  }, [user]);

  const isStudent = user?.role === 'student';

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary to-blue-500 rounded-card p-8 text-white shadow-subtle relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">Good morning, {user?.name?.split(' ')[0]}! 👋</h1>
          <div className="flex items-center gap-3">
            <span className="bg-white/20 text-white px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm">
              {isStudent ? 'STUDENT' : 'ALUMNI'}
            </span>
            <p className="text-blue-100 font-medium">Ready to grow your professional network today?</p>
          </div>
        </div>
        {/* Background decorative elements */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-white opacity-5 mix-blend-overlay"></div>
        <div className="absolute bottom-0 right-32 -mb-20 w-40 h-40 rounded-full bg-white opacity-10 mix-blend-overlay"></div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading ? (
          <>
            <StatSkeleton />
            <StatSkeleton />
            <StatSkeleton />
            <StatSkeleton />
          </>
        ) : (
          <>
            <div className="card flex flex-col transition-all hover:shadow-md hover:-translate-y-1">
              <div className="w-12 h-12 rounded-full bg-blue-100 text-primary flex items-center justify-center mb-4">
                <Users size={24} />
              </div>
              <h3 className="text-3xl font-bold text-textPrimary mb-1">{stats.connections}</h3>
              <p className="text-textSecondary text-sm font-medium hover:text-primary transition-colors cursor-pointer">Total Connections</p>
            </div>
            
            <div className="card flex flex-col transition-all hover:shadow-md hover:-translate-y-1">
              <div className="w-12 h-12 rounded-full bg-orange-100 text-orange-500 flex items-center justify-center mb-4">
                <Clock size={24} />
              </div>
              <h3 className="text-3xl font-bold text-textPrimary mb-1">{stats.requests}</h3>
              <p className="text-textSecondary text-sm font-medium hover:text-primary transition-colors cursor-pointer">Pending Requests</p>
            </div>

            <div className="card flex flex-col transition-all hover:shadow-md hover:-translate-y-1">
              <div className="w-12 h-12 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center mb-4">
                <BarChart2 size={24} />
              </div>
              <h3 className="text-3xl font-bold text-textPrimary mb-1">{stats.polls}</h3>
              <p className="text-textSecondary text-sm font-medium hover:text-primary transition-colors cursor-pointer">Active Polls</p>
            </div>

            <div className="card flex flex-col transition-all hover:shadow-md hover:-translate-y-1">
              <div className="w-12 h-12 rounded-full bg-green-100 text-secondary flex items-center justify-center mb-4">
                <Video size={24} />
              </div>
              <h3 className="text-3xl font-bold text-textPrimary mb-1">{stats.sessions}</h3>
              <p className="text-textSecondary text-sm font-medium hover:text-primary transition-colors cursor-pointer">Upcoming Sessions</p>
            </div>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Quick Actions */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold text-textPrimary">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {isStudent ? (
              <>
                <Link to="/discover" className="p-5 rounded-card bg-blue-50 border border-blue-100 hover:border-primary hover:shadow-md transition-all group flex flex-col h-full">
                  <div className="bg-white w-10 h-10 rounded-full flex items-center justify-center shadow-sm mb-3 group-hover:scale-110 transition-transform text-primary">
                    <Search size={20} />
                  </div>
                  <h3 className="font-bold text-primary mb-1">Find Alumni</h3>
                  <p className="text-xs text-textSecondary mt-auto">Browse mentors matching your field.</p>
                </Link>
                
                <Link to="/polls" className="p-5 rounded-card bg-purple-50 border border-purple-100 hover:border-purple-500 hover:shadow-md transition-all group flex flex-col h-full">
                  <div className="bg-white w-10 h-10 rounded-full flex items-center justify-center shadow-sm mb-3 group-hover:scale-110 transition-transform text-purple-600">
                     <BarChart2 size={20} />
                  </div>
                  <h3 className="font-bold text-purple-700 mb-1">Post a Poll</h3>
                  <p className="text-xs text-textSecondary mt-auto">Get opinions securely.</p>
                </Link>

                <Link to="/sessions" className="p-5 rounded-card bg-green-50 border border-green-100 hover:border-secondary hover:shadow-md transition-all group flex flex-col h-full">
                  <div className="bg-white w-10 h-10 rounded-full flex items-center justify-center shadow-sm mb-3 group-hover:scale-110 transition-transform text-secondary">
                     <Video size={20} />
                  </div>
                  <h3 className="font-bold text-green-700 mb-1">Join a Session</h3>
                  <p className="text-xs text-textSecondary mt-auto">Learn closely from Alumni.</p>
                </Link>
              </>
            ) : (
              <>
                <Link to="/sessions" className="p-5 rounded-card bg-blue-50 border border-blue-100 hover:border-primary hover:shadow-md transition-all group flex flex-col h-full">
                  <div className="bg-white w-10 h-10 rounded-full flex items-center justify-center shadow-sm mb-3 group-hover:scale-110 transition-transform text-primary">
                     <Video size={20} />
                  </div>
                  <h3 className="font-bold text-primary mb-1">Host a Session</h3>
                  <p className="text-xs text-textSecondary mt-auto">Guide the incoming generation.</p>
                </Link>
                
                <Link to="/meets" className="p-5 rounded-card bg-green-50 border border-green-100 hover:border-secondary hover:shadow-md transition-all group flex flex-col h-full">
                  <div className="bg-white w-10 h-10 rounded-full flex items-center justify-center shadow-sm mb-3 group-hover:scale-110 transition-transform text-secondary">
                     <Clock size={20} />
                  </div>
                  <h3 className="font-bold text-green-700 mb-1">Create a Meet</h3>
                  <p className="text-xs text-textSecondary mt-auto">Launch an Alumni meetup.</p>
                </Link>

                <Link to="/connections" className="p-5 rounded-card bg-orange-50 border border-orange-100 hover:border-orange-500 hover:shadow-md transition-all group flex flex-col h-full">
                  <div className="bg-white w-10 h-10 rounded-full flex items-center justify-center shadow-sm mb-3 group-hover:scale-110 transition-transform text-orange-500">
                     <Users size={20} />
                  </div>
                  <h3 className="font-bold text-orange-600 mb-1">View Requests</h3>
                  <p className="text-xs text-textSecondary mt-auto">Accept network proposals.</p>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-textPrimary">Recent Activity</h2>
            <Link to="/notifications" className="text-sm font-medium text-primary hover:underline flex items-center gap-1">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          
          <div className="flex-1 space-y-4">
            {loading ? (
               <div className="flex items-center justify-center h-full text-gray-400">Loading feeds...</div>
            ) : activities.length === 0 ? (
               <div className="flex flex-col items-center justify-center h-full py-8 text-center">
                 <Bell size={40} className="text-gray-200 mb-2" />
                 <p className="text-textSecondary text-sm">No recent activities</p>
               </div>
            ) : (
              activities.map((item) => (
                <div key={item._id} className="flex gap-3 group">
                  <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100 group-hover:bg-primary group-hover:text-white transition-colors text-gray-500">
                    <Bell size={14} />
                  </div>
                  <div>
                    <p className={`text-sm ${item.isRead ? 'text-textSecondary' : 'text-textPrimary font-medium'}`}>
                      {item.message}
                    </p>
                    <span className="text-xs text-gray-400">
                      {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
