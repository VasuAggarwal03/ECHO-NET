import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Briefcase, GraduationCap, Edit, Plus, Clock, MessageSquare, Link as Linkedin, Trash2, X, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import { useAuth } from '../AuthContext';

const Profile = () => {
  const { id } = useParams(); // if no id, it means /profile/me due to routing tracking
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const profileId = id || currentUser?._id;
  
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [connections, setConnections] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [showEdit, setShowEdit] = useState(false);
  const [editForm, setEditForm] = useState({});

  useEffect(() => {
    if(!profileId) return;
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const [profRes, connRes, sentRes] = await Promise.all([
          api.get(id && id !== 'me' ? `/users/${id}` : '/auth/me'),
          api.get('/connections/my-connections'),
          api.get('/connections/sent')
        ]);
        setProfile(id && id !== 'me' ? profRes.data : profRes.data.user);
        setEditForm(id && id !== 'me' ? profRes.data : profRes.data.user);
        
        const connectedIds = connRes.data.map(c => c.senderId._id === profileId ? c.receiverId._id : c.senderId._id);
        setConnections(connectedIds);
        setSentRequests(sentRes.data.map(r => r.receiverId._id));
      } catch (err) { toast.error('Failed to load profile'); }
      finally { setLoading(false); }
    };
    fetchProfile();
  }, [id, profileId]);

  const handleConnect = async () => {
    try {
      await api.post('/connections/request', { receiverId: profile._id });
      setSentRequests([...sentRequests, profile._id]);
      toast.success('Request sent');
    } catch (err) {}
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put(`/users/${profile._id}`, editForm);
      setProfile(res.data.user);
      setShowEdit(false);
      toast.success('Profile updated');
    } catch(err) { toast.error('Update failed'); }
  };

  if (loading) return <div className="p-12 text-center text-gray-500">Loading Profile...</div>;
  if (!profile) return <div className="text-center p-12 text-error">Profile Not Found</div>;

  const isMe = profile._id === currentUser._id;
  const isConnected = connections.includes(profile._id);
  const isPending = sentRequests.includes(profile._id);
  const isStudent = profile.role === 'student';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Top Card Cover */}
      <div className="card overflow-hidden p-0 relative">
        <div className="h-[200px] bg-gradient-to-r from-blue-400 to-primary"></div>
        <div className="px-8 pb-8 relative">
          <div className="flex justify-between items-end -mt-12 mb-4">
            <img src={profile.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=fff&color=2563eb`} 
                 alt="" className="w-24 h-24 rounded-full border-4 border-white shadow-md bg-white object-cover" />
            
            {!isMe && (
               <div className="flex gap-2">
                 {isConnected ? (
                   <button onClick={()=>navigate('/messages')} className="bg-blue-50 text-primary border border-blue-100 rounded-btn px-6 py-2 font-medium flex items-center gap-2 hover:bg-blue-100 transition"><MessageSquare size={16}/> Message</button>
                 ) : isPending ? (
                   <button disabled className="bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-btn px-6 py-2 font-medium flex items-center gap-2 opacity-70"><Clock size={16}/> Pending</button>
                 ) : (
                   <button onClick={handleConnect} className="bg-primary text-white rounded-btn px-6 py-2 font-medium flex items-center gap-2 hover:bg-blue-700 transition"><Plus size={16}/> Connect</button>
                 )}
               </div>
            )}
            
            {isMe && (
              <button onClick={() => setShowEdit(true)} className="bg-white text-textPrimary border border-gray-200 shadow-sm rounded-btn px-4 py-2 text-sm font-medium hover:bg-gray-50 flex items-center gap-2 transition">
                <Edit size={16} /> Edit Profile
              </button>
            )}
          </div>
          
          <div>
            <h1 className="text-2xl font-bold text-textPrimary leading-tight mb-1">{profile.name}</h1>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider inline-block mb-3 ${isStudent ? 'bg-blue-100 text-primary' : 'bg-green-100 text-secondary'}`}>
              {profile.role}
            </span>
            <p className="text-textSecondary flex gap-4 text-sm font-medium">
              <span className="flex items-center gap-1"><Users size={14}/> {connections.length} Connections</span>
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Column (Details) */}
        <div className="md:col-span-2 space-y-6">
          <div className="card">
            <h3 className="font-bold text-lg mb-3">About</h3>
            <p className="text-textSecondary text-sm p-4 bg-gray-50 rounded-lg whitespace-pre-wrap">
              {profile.bio || "No bio provided yet."}
            </p>

            <h3 className="font-bold text-lg mt-6 mb-3">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {profile.skills?.length > 0 ? profile.skills.map((s, i) => (
                <span key={i} className={`px-3 py-1 rounded-full text-xs font-semibold ${isStudent ? 'bg-blue-50 text-blue-700' : 'bg-green-50 text-green-700'}`}>{s}</span>
              )) : <span className="text-sm text-gray-400">No skills listed.</span>}
            </div>
          </div>
        </div>

        {/* Right Column (Info List) */}
        <div className="space-y-6">
          <div className="card p-5 h-auto">
             <h3 className="font-bold mb-4 border-b pb-2">Details</h3>
             <ul className="space-y-4 text-sm">
                <li><span className="block text-xs text-gray-400 mb-0.5">Education</span><div className="font-medium flex gap-2"><GraduationCap size={16} className="text-gray-400"/> {profile.college}</div></li>
                <li><span className="block text-xs text-gray-400 mb-0.5">Course & Branch</span><div className="font-medium text-textSecondary">{profile.course} - {profile.branch}</div></li>
                
                {isStudent ? (
                  <>
                    <li><span className="block text-xs text-gray-400 mb-0.5">Current Status</span><div className="font-medium text-textSecondary">{profile.currentYear}</div></li>
                    <li><span className="block text-xs text-gray-400 mb-0.5">Batch</span><div className="font-medium text-textSecondary">{profile.batchYear}</div></li>
                  </>
                ) : (
                  <>
                    <li><span className="block text-xs text-gray-400 mb-0.5">Graduation</span><div className="font-medium text-textSecondary">{profile.graduationYear} (Batch {profile.batch})</div></li>
                    <li><span className="block text-xs text-gray-400 mb-0.5">Current Role</span><div className="font-medium flex gap-2"><Briefcase size={16} className="text-gray-400"/> {profile.jobTitle}</div></li>
                    <li><span className="block text-xs text-gray-400 mb-0.5">Company</span><div className="font-medium text-textSecondary">{profile.company}</div></li>
                    <li><span className="block text-xs text-gray-400 mb-0.5">Domain & Experience</span><div className="font-medium text-textSecondary">{profile.domain} • {profile.experience}</div></li>
                  </>
                )}

                {profile.linkedIn && (
                  <li className="pt-2"><a href={profile.linkedIn.startsWith('http')?profile.linkedIn:`https://${profile.linkedIn}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-primary hover:underline font-medium"><Linkedin size={16} /> LinkedIn Profile</a></li>
                )}
             </ul>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {showEdit && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-card w-full max-w-lg p-6 relative max-h-[90vh] overflow-y-auto">
            <button onClick={() => setShowEdit(false)} className="absolute top-4 right-4 text-gray-400"><X size={20} /></button>
            <h2 className="text-xl font-bold mb-6">Edit Profile</h2>
            <form onSubmit={handleUpdate} className="space-y-4">
              <input type="text" placeholder="Name" value={editForm.name||''} onChange={e=>setEditForm({...editForm, name:e.target.value})} className="w-full p-2 border rounded" required/>
              <input type="url" placeholder="Profile Pic URL" value={editForm.profilePic||''} onChange={e=>setEditForm({...editForm, profilePic:e.target.value})} className="w-full p-2 border rounded"/>
              <textarea placeholder="Bio" rows="3" value={editForm.bio||''} onChange={e=>setEditForm({...editForm, bio:e.target.value})} className="w-full p-2 border rounded resize-none" maxLength="200"/>
              
              <div className="grid grid-cols-2 gap-2">
                <input type="text" placeholder="College" value={editForm.college||''} onChange={e=>setEditForm({...editForm, college:e.target.value})} className="w-full p-2 border rounded" required/>
                <input type="text" placeholder="Location/LinkedIn" value={editForm.linkedIn||''} onChange={e=>setEditForm({...editForm, linkedIn:e.target.value})} className="w-full p-2 border rounded"/>
              </div>

              {!isStudent && (
                 <div className="grid grid-cols-2 gap-2">
                    <input type="text" placeholder="Company" value={editForm.company||''} onChange={e=>setEditForm({...editForm, company:e.target.value})} className="w-full p-2 border rounded"/>
                    <input type="text" placeholder="Job Title" value={editForm.jobTitle||''} onChange={e=>setEditForm({...editForm, jobTitle:e.target.value})} className="w-full p-2 border rounded"/>
                 </div>
              )}
              
              <button type="submit" className="w-full py-2.5 bg-primary text-white rounded-btn font-medium mt-4">Save Changes</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default Profile;
