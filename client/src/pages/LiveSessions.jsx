import React, { useState, useEffect } from 'react';
import { Video, Calendar as CalIcon, Clock, Plus, Trash2, ExternalLink, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import { useAuth } from '../AuthContext';

const LiveSessions = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: '', description: '', date: '', time: '', link: '' });

  useEffect(() => { fetchSessions(); }, []);

  const fetchSessions = async () => {
    try {
      const res = await api.get('/sessions');
      setSessions(res.data);
    } catch (err) { toast.error('Failed to load sessions'); } 
    finally { setLoading(false); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const dt = new Date(`${form.date}T${form.time}`);
      await api.post('/sessions/create', { ...form, sessionDate: dt });
      toast.success('Session scheduled!');
      setShowModal(false);
      setForm({ title: '', description: '', date: '', time: '', link: '' });
      fetchSessions();
    } catch (err) { toast.error('Failed to create session'); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/sessions/${id}`);
      toast.success('Session deleted');
      setSessions(sessions.filter(s => s._id !== id));
    } catch (err) { toast.error('Failed to delete'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-textPrimary">Live Sessions</h1>
          <p className="text-textSecondary">Real-time mentorship and guidance</p>
        </div>
        {user?.role === 'alumni' && (
          <button onClick={() => setShowModal(true)} className="btn-primary">
            <Plus size={18} /> Host a Session
          </button>
        )}
      </div>

      {loading ? ( <div className="p-8 text-center text-gray-500">Loading...</div> ) 
      : sessions.length === 0 ? (
        <div className="card text-center py-16 text-textSecondary">
          <Video size={48} className="mx-auto text-gray-300 mb-4" />
          <p>No upcoming live sessions</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {sessions.map(s => {
            const dateObj = new Date(s.sessionDate);
            const isPast = dateObj < new Date();
            const isMine = s.hostedBy._id === user._id || s.hostedBy === user._id;
            
            return (
              <div key={s._id} className={`card flex flex-col relative transition border-t-4 ${isPast ? 'border-t-gray-400 opacity-80' : 'border-t-primary hover:-translate-y-1'}`}>
                {isMine && <button onClick={() => handleDelete(s._id)} className="absolute top-4 right-4 text-gray-400 hover:text-error"><Trash2 size={16} /></button>}
                
                <div className="flex items-center gap-2 mb-4">
                  <span className={`px-2 py-1 text-[10px] font-bold rounded uppercase tracking-wider ${isPast ? 'bg-gray-100 text-gray-500' : 'bg-blue-100 text-primary'}`}>
                    {isPast ? 'Past Session' : 'Upcoming'}
                  </span>
                </div>
                
                <h3 className="font-bold text-lg mb-1">{s.title}</h3>
                <p className="text-sm text-textSecondary mb-4 line-clamp-2">{s.description}</p>
                
                <div className="space-y-2 mt-auto mb-4 border-t pt-4 border-gray-100 text-sm text-textSecondary">
                  <div className="flex items-center gap-2 font-medium text-textPrimary">
                    <img src={s.hostedBy?.profilePic || `https://ui-avatars.com/api/?name=${s.hostedBy?.name}&background=random`} className="w-5 h-5 rounded-full" alt="" />
                    {s.hostedBy?.name}
                  </div>
                  <div className="flex items-center gap-2"><CalIcon size={14}/> {dateObj.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</div>
                  <div className="flex items-center gap-2"><Clock size={14}/> {dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                </div>

                <a href={s.link} target="_blank" rel="noreferrer" className={`w-full py-2.5 rounded-btn flex items-center justify-center gap-2 text-sm font-medium transition ${isPast ? 'bg-gray-100 text-gray-400 pointer-events-none' : 'bg-primary text-white hover:bg-blue-700 hover:shadow-subtle'}`}>
                  <ExternalLink size={16} /> Join Session
                </a>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Creating */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-card w-full max-w-md p-6 relative">
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-gray-400"><X size={20} /></button>
            <h2 className="text-xl font-bold mb-4">Host Live Session</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <input type="text" placeholder="Session Title" required value={form.title} onChange={e=>setForm({...form, title: e.target.value})} className="w-full p-2 border rounded-md" />
              <textarea placeholder="Description" rows="3" value={form.description} onChange={e=>setForm({...form, description: e.target.value})} className="w-full p-2 border rounded-md resize-none" />
              <div className="grid grid-cols-2 gap-2">
                <input type="date" required value={form.date} onChange={e=>setForm({...form, date: e.target.value})} className="border p-2 rounded-md" />
                <input type="time" required value={form.time} onChange={e=>setForm({...form, time: e.target.value})} className="border p-2 rounded-md" />
              </div>
              <input type="url" placeholder="Zoom/Meet Link" required value={form.link} onChange={e=>setForm({...form, link: e.target.value})} className="w-full p-2 border rounded-md" />
              <button type="submit" className="w-full py-2.5 bg-primary text-white rounded-btn font-medium mt-2">Schedule Session</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default LiveSessions;
