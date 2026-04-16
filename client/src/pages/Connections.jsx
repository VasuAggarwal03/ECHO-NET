import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, X, Clock, MessageSquare, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import { useAuth } from '../AuthContext';

const Connections = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('my-connections');
  const [data, setData] = useState({ connections: [], pending: [], sent: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchConnections();
  }, [tab]);

  const fetchConnections = async () => {
    try {
      setLoading(true);
      const endpoint = tab === 'my-connections' ? '/my-connections' : tab === 'pending' ? '/pending' : '/sent';
      const res = await api.get(`/connections${endpoint}`);
      setData(prev => ({ ...prev, [tab.replace('-', '')]: res.data }));
    } catch (err) {
      toast.error('Failed to load connections');
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (id, status) => {
    try {
      await api.put(`/connections/respond/${id}`, { status });
      toast.success(`Request ${status}`);
      // Remove from pending UI
      setData(prev => ({
        ...prev,
        pending: prev.pending.filter(req => req._id !== id)
      }));
    } catch (err) {
      toast.error('Failed to respond to request');
    }
  };

  const currentList = data[tab.replace('-', '')] || [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-textPrimary">Network Connections</h1>

      {/* Tabs */}
      <div className="flex border-b border-borderColor">
        {[
          { id: 'my-connections', label: 'My Connections' },
          { id: 'pending', label: 'Pending Requests' },
          { id: 'sent', label: 'Sent Requests' }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-6 py-3 font-medium text-sm transition-colors relative ${
              tab === t.id ? 'text-primary' : 'text-textSecondary hover:text-textPrimary'
            }`}
          >
            {t.label}
            {tab === t.id && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t-full"></div>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-12 text-gray-500">Loading...</div>
      ) : currentList.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-card border border-borderColor">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
            <AlertCircle size={32} />
          </div>
          <h3 className="font-bold text-lg text-textPrimary">No tracking found</h3>
          <p className="text-textSecondary">You don't have any connections in this category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {currentList.map(item => {
            // Determine other user details depending on request type
            const otherUser = tab === 'sent' ? item.receiverId : tab === 'pending' ? item.senderId : 
              (item.senderId._id === user._id ? item.receiverId : item.senderId);

            if (!otherUser) return null;

            return (
              <div key={item._id} className="card flex items-center gap-4 transition-all hover:border-gray-300">
                <img 
                  src={otherUser.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(otherUser.name)}&background=f8fafc&color=1e293b`} 
                  alt={otherUser.name}
                  className="w-16 h-16 rounded-full border border-gray-200 cursor-pointer object-cover"
                  onClick={() => navigate(`/profile/${otherUser._id}`)}
                />
                <div className="flex-1 min-w-0">
                  <h3 
                    className="font-bold text-textPrimary hover:underline cursor-pointer truncate"
                    onClick={() => navigate(`/profile/${otherUser._id}`)}
                  >
                    {otherUser.name}
                  </h3>
                  <p className="text-sm text-textSecondary truncate">{otherUser.role === 'alumni' ? 'Alumni' : 'Student'}</p>
                </div>
                
                <div className="flex gap-2">
                  {tab === 'pending' && (
                    <>
                      <button onClick={() => handleRespond(item._id, 'accepted')} className="p-2 bg-green-100 text-secondary rounded-full hover:bg-green-200 transition" title="Accept">
                        <Check size={20} />
                      </button>
                      <button onClick={() => handleRespond(item._id, 'rejected')} className="p-2 bg-red-100 text-error rounded-full hover:bg-red-200 transition" title="Reject">
                        <X size={20} />
                      </button>
                    </>
                  )}
                  {tab === 'my-connections' && (
                    <button onClick={() => navigate(`/messages`)} className="px-4 py-2 bg-blue-50 text-primary border border-blue-100 rounded-btn text-sm font-medium hover:bg-blue-100 transition flex items-center gap-2">
                      <MessageSquare size={16} /> Message
                    </button>
                  )}
                  {tab === 'sent' && (
                    <button disabled className="px-4 py-2 bg-gray-50 border border-gray-200 text-gray-500 rounded-btn text-sm font-medium flex items-center gap-2">
                      <Clock size={16} /> Pending
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Connections;
