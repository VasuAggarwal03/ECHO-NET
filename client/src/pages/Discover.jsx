import React, { useState, useEffect } from 'react';
import { Search, MapPin, Briefcase, Plus, Clock, Check, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api';
import { useAuth } from '../AuthContext';

const Discover = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [alumni, setAlumni] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [myConnections, setMyConnections] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [domainFilter, setDomainFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role !== 'student') {
      navigate('/dashboard');
      return;
    }
    
    const fetchData = async () => {
      try {
        setLoading(true);
        const [alumniRes, sentRes, connRes] = await Promise.all([
          api.get('/users/role/alumni'),
          api.get('/connections/sent'),
          api.get('/connections/my-connections')
        ]);
        setAlumni(alumniRes.data);
        setSentRequests(sentRes.data.map(req => req.receiverId._id || req.receiverId));
        
        // Also map my connections
        const connectedIds = connRes.data.map(c => 
          c.senderId._id === user._id ? c.receiverId._id : c.senderId._id
        );
        setMyConnections(connectedIds);
      } catch (err) {
        toast.error('Failed to load alumni');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user, navigate]);

  const handleConnect = async (receiverId) => {
    try {
      await api.post('/connections/request', { receiverId });
      setSentRequests([...sentRequests, receiverId]);
      toast.success('Connection request sent');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send request');
    }
  };

  const filteredAlumni = alumni.filter(a => {
    const matchesSearch = (a.name?.toLowerCase().includes(searchTerm.toLowerCase())) || 
                          (a.company?.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesDomain = domainFilter ? a.domain === domainFilter : true;
    return matchesSearch && matchesDomain;
  });

  const domains = [...new Set(alumni.map(a => a.domain).filter(Boolean))];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-textPrimary">Discover Alumni</h1>
          <p className="text-textSecondary">Find and connect with industry mentors</p>
        </div>
        
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Search by name, company..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-borderColor rounded-btn bg-white focus:outline-none focus:border-primary"
            />
          </div>
          <select 
            value={domainFilter} 
            onChange={(e) => setDomainFilter(e.target.value)}
            className="px-4 py-2 border border-borderColor rounded-btn bg-white focus:outline-none focus:border-primary"
          >
            <option value="">All Domains</option>
            {domains.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="card animate-pulse h-[300px]">
               <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto mb-4"></div>
               <div className="h-6 bg-gray-200 rounded w-1/2 mx-auto mb-2"></div>
               <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto"></div>
            </div>
          ))}
        </div>
      ) : filteredAlumni.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-card border border-borderColor">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search size={32} className="text-gray-400" />
          </div>
          <h3 className="font-bold text-lg text-textPrimary">No alumni found</h3>
          <p className="text-textSecondary">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAlumni.map(alumnus => {
            const isConnected = myConnections.includes(alumnus._id);
            const isPending = sentRequests.includes(alumnus._id);

            return (
              <div key={alumnus._id} className="card flex flex-col items-center text-center hover:shadow-md transition-shadow">
                <img 
                  src={alumnus.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(alumnus.name)}&background=2563EB&color=fff`} 
                  alt={alumnus.name}
                  className="w-16 h-16 rounded-full border-2 border-white shadow-sm mb-3 object-cover cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => navigate(`/profile/${alumnus._id}`)}
                />
                
                <h3 
                  className="font-bold text-lg text-textPrimary hover:text-primary cursor-pointer mb-1 transition-colors"
                  onClick={() => navigate(`/profile/${alumnus._id}`)}
                >
                  {alumnus.name}
                </h3>
                <p className="text-sm font-medium text-textPrimary flex items-center gap-1 justify-center">
                  <Briefcase size={14} className="text-gray-400" />
                  {alumnus.jobTitle} {alumnus.company && `at ${alumnus.company}`}
                </p>
                {alumnus.domain && (
                  <span className="bg-green-100 text-secondary text-xs px-2 py-0.5 rounded-full mt-2 font-medium">
                    {alumnus.domain}
                  </span>
                )}

                <div className="flex flex-wrap gap-1 justify-center mt-4">
                  {alumnus.skills?.slice(0,3).map(skill => (
                    <span key={skill} className="bg-gray-100 text-textSecondary text-xs px-2 py-1 rounded-md">{skill}</span>
                  ))}
                  {alumnus.skills?.length > 3 && (
                    <span className="bg-gray-100 text-textSecondary text-xs px-2 py-1 rounded-md">+{alumnus.skills.length - 3}</span>
                  )}
                </div>

                <div className="mt-auto w-full pt-6 flex gap-2">
                  <button 
                    onClick={() => navigate(`/profile/${alumnus._id}`)}
                    className="flex-1 py-2 border border-borderColor text-textSecondary hover:bg-gray-50 rounded-btn transition-colors text-sm font-medium"
                  >
                    View Profile
                  </button>
                  
                  {isConnected ? (
                    <button 
                      onClick={() => navigate(`/messages`)}
                      className="flex-1 py-2 bg-green-50 text-secondary border border-green-100 rounded-btn flex items-center justify-center gap-1 text-sm font-medium hover:bg-green-100 transition-colors"
                    >
                      <MessageSquare size={16} /> Message
                    </button>
                  ) : isPending ? (
                    <button disabled className="flex-1 py-2 bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-btn flex items-center justify-center gap-1 text-sm font-medium opacity-70 cursor-not-allowed">
                      <Clock size={16} /> Pending
                    </button>
                  ) : (
                    <button 
                      onClick={() => handleConnect(alumnus._id)}
                      className="flex-1 py-2 bg-primary text-white rounded-btn flex items-center justify-center gap-1 text-sm font-medium hover:bg-blue-700 transition-colors"
                    >
                      <Plus size={16} /> Connect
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

export default Discover;
