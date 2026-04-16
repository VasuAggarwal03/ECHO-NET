import React, { useState, useEffect } from 'react';
import { Calendar as CalIcon, MapPin, Plus, Trash2, Users, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import { useAuth } from '../AuthContext';

const Meets = () => {
  const { user } = useAuth();
  const [meets, setMeets] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: '', description: '', venue: '', type: 'online', date: '', time: '' });

  useEffect(() => { fetchMeets(); }, []);

  const fetchMeets = async () => {
    try {
      const res = await api.get('/meets');
      setMeets(res.data);
    } catch (err) { toast.error('Failed to load meets'); } 
    finally { setLoading(false); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const dt = new Date(`${form.date}T${form.time}`);
      await api.post('/meets/create', { ...form, eventDate: dt });
      toast.success('Meet event created!');
      setShowModal(false);
      fetchMeets();
    } catch (err) { toast.error('Failed to create meet'); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/meets/${id}`);
      toast.success('Meet deleted');
      setMeets(meets.filter(m => m._id !== id));
    } catch (err) { toast.error('Failed to delete'); }
  };

  const toggleRegister = async (meet) => {
    const isRegistered = meet.attendees.includes(user._id);
    try {
      if (isRegistered) {
        await api.delete(`/meets/unregister/${meet._id}`);
        toast.success('Unregistered');
      } else {
        await api.post(`/meets/register/${meet._id}`);
        toast.success('Registered successfully!');
      }
      fetchMeets();
    } catch (err) { toast.error('Registration failed'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-textPrimary">Alumni Meets</h1>
          <p className="text-textSecondary">Network through online and offline gatherings</p>
        </div>
        {user?.role === 'alumni' && (
          <button onClick={() => setShowModal(true)} className="btn-secondary">
            <Plus size={18} /> Create Meet
          </button>
        )}
      </div>

      {loading ? ( <div className="p-8 text-center">Loading...</div> ) 
      : meets.length === 0 ? (
        <div className="card text-center py-16 text-textSecondary">
          <CalIcon size={48} className="mx-auto text-gray-300 mb-4" />
          <p>No upcoming meets scheduled</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {meets.map(meet => {
            const dateObj = new Date(meet.eventDate);
            const isMine = meet.organizer._id === user._id || meet.organizer === user._id;
            const isRegistered = meet.attendees.includes(user._id);
            
            return (
              <div key={meet._id} className="card relative transition hover:-translate-y-1">
                {isMine && <button onClick={() => handleDelete(meet._id)} className="absolute top-4 right-4 text-gray-400 hover:text-error"><Trash2 size={16} /></button>}
                
                <span className={`px-2 py-1 text-[10px] font-bold rounded uppercase tracking-wider mb-2 inline-block ${meet.type === 'online' ? 'bg-blue-100 text-primary' : 'bg-orange-100 text-orange-600'}`}>
                  {meet.type}
                </span>
                
                <h3 className="font-bold text-xl mb-1">{meet.title}</h3>
                <p className="text-sm text-textSecondary mb-4 line-clamp-2">{meet.description}</p>
                
                <div className="flex gap-4 border-y border-gray-100 py-3 mb-4 text-sm text-textSecondary">
                  <div className="flex items-center gap-1"><CalIcon size={14}/> {dateObj.toLocaleDateString([], { month: 'short', day: 'numeric' })}</div>
                  <div className="flex items-center gap-1"><MapPin size={14}/> {meet.venue}</div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img src={meet.organizer.profilePic || `https://ui-avatars.com/api/?name=${meet.organizer.name}&background=random`} alt="" className="w-8 h-8 rounded-full border border-gray-200" />
                    <div>
                      <p className="text-xs font-semibold text-textPrimary">{meet.organizer.name}</p>
                      <p className="text-[10px] text-textSecondary">Organizer</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-xs text-textSecondary font-medium flex items-center gap-1">
                      <Users size={14}/> {meet.attendees.length}
                    </div>
                    {isMine ? (
                      <button disabled className="px-4 py-1.5 rounded-btn bg-gray-100 text-gray-400 text-sm font-medium">Your Meet</button>
                    ) : (
                      <button 
                        onClick={() => toggleRegister(meet)}
                        className={`px-4 py-1.5 rounded-btn text-sm font-medium transition ${isRegistered ? 'bg-green-100 text-secondary hover:bg-green-200 flex items-center gap-1' : 'bg-primary text-white hover:bg-blue-700'}`}
                      >
                        {isRegistered ? <><Check size={14}/> Registered</> : 'Register'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-card w-full max-w-md p-6 relative animate-in fade-in zoom-in-95">
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-gray-400"><X size={20} /></button>
            <h2 className="text-xl font-bold mb-4">Create Alumni Meet</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <input type="text" placeholder="Event Title" required value={form.title} onChange={e=>setForm({...form, title: e.target.value})} className="w-full p-2 border rounded-md" />
              <textarea placeholder="Description" rows="3" value={form.description} onChange={e=>setForm({...form, description: e.target.value})} className="w-full p-2 border rounded-md resize-none" />
              <div className="grid grid-cols-2 gap-2">
                <select value={form.type} onChange={e=>setForm({...form, type: e.target.value})} className="border p-2 rounded-md">
                   <option value="online">Online</option>
                   <option value="offline">Offline</option>
                </select>
                <input type="text" placeholder="Zoom Link / Address" required value={form.venue} onChange={e=>setForm({...form, venue: e.target.value})} className="border p-2 rounded-md" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input type="date" required value={form.date} onChange={e=>setForm({...form, date: e.target.value})} className="border p-2 rounded-md" />
                <input type="time" required value={form.time} onChange={e=>setForm({...form, time: e.target.value})} className="border p-2 rounded-md" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-secondary text-white rounded-btn font-medium mt-2">Publish Event</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default Meets;
