import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, MessageSquare, BarChart2, Video, Calendar, Award, X, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import { formatDistanceToNow } from 'date-fns';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => { fetchNotifs(); }, []);

  const fetchNotifs = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch (err) { toast.error('Failed to load notifications'); } 
    finally { setLoading(false); }
  };

  const handleMarkAll = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(notifications.map(n => ({...n, isRead: true})));
      toast.success('All marked as read');
    } catch (err) {}
  };

  const handleRead = async (id, type) => {
    try {
      await api.put(`/notifications/read/${id}`);
      setNotifications(notifications.map(n => n._id === id ? {...n, isRead: true} : n));
      // redirect dynamically
      if (type === 'message') navigate('/messages');
      else if (type === 'connection') navigate('/connections');
      else if (type === 'poll') navigate('/polls');
      else if (type === 'session') navigate('/sessions');
      else if (type === 'meet') navigate('/meets');
      else if (type === 'award') navigate('/awards');
    } catch (err) {}
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications(notifications.filter(n => n._id !== id));
    } catch (err) { toast.error('Failed to delete'); }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'connection': return <Users size={20} className="text-blue-500" />;
      case 'message': return <MessageSquare size={20} className="text-green-500" />;
      case 'poll': return <BarChart2 size={20} className="text-purple-500" />;
      case 'session': return <Video size={20} className="text-orange-500" />;
      case 'meet': return <Calendar size={20} className="text-pink-500" />;
      case 'award': return <Award size={20} className="text-yellow-500" />;
      default: return <Bell size={20} />;
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-card border border-borderColor sticky top-[80px] z-10 shadow-sm">
        <h1 className="text-xl font-bold text-textPrimary">Your Notifications</h1>
        {notifications.some(n=>!n.isRead) && (
          <button onClick={handleMarkAll} className="px-4 py-1.5 border border-gray-300 rounded-btn text-sm font-medium hover:bg-gray-50 flex items-center gap-2">
             <CheckCircle2 size={16}/> Mark All Read
          </button>
        )}
      </div>

      {loading ? <div className="text-center p-8">Loading...</div> : notifications.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-xl font-bold mb-2 text-textPrimary">You're all caught up!</h2>
          <p>No new notifications to show right now.</p>
        </div>
      ) : (
        <div className="border border-borderColor rounded-card overflow-hidden bg-white">
          {notifications.map(n => (
            <div 
              key={n._id} 
              onClick={() => handleRead(n._id, n.type)}
              className={`p-4 border-b border-gray-100 flex items-start gap-4 cursor-pointer transition ${!n.isRead ? 'bg-blue-50/30' : 'bg-white hover:bg-gray-50'}`}
            >
              <div className="w-10 h-10 rounded-full bg-white border border-gray-100 shadow-sm flex items-center justify-center shrink-0">
                {getIcon(n.type)}
              </div>
              <div className="flex-1 min-w-0 mt-1">
                <p className={`text-sm ${!n.isRead ? 'font-semibold text-textPrimary' : 'text-textSecondary'}`}>
                  {n.message}
                </p>
                <span className="text-xs text-gray-400 mt-1 block">
                  {formatDistanceToNow(new Date(n.createdAt), {addSuffix: true})}
                </span>
              </div>
              <button onClick={(e) => handleDelete(e, n._id)} className="p-2 text-gray-400 hover:text-error hover:bg-red-50 rounded transition shrink-0">
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default Notifications;
