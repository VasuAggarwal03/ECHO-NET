import React, { useState, useEffect } from 'react';
import { BarChart2, Check, Clock, Plus, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import { useAuth } from '../AuthContext';
import { formatDistanceToNow } from 'date-fns';

const Polls = () => {
  const { user } = useAuth();
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newPoll, setNewPoll] = useState({ question: '', options: ['', ''] });

  useEffect(() => {
    fetchPolls();
  }, []);

  const fetchPolls = async () => {
    try {
      const res = await api.get('/polls');
      setPolls(res.data);
    } catch (err) {
      toast.error('Failed to load polls');
    } finally { setLoading(false); }
  };

  const handleVote = async (pollId, optIndex) => {
    if (user.role !== 'alumni') return toast.error('Only alumni can vote');
    try {
      await api.post(`/polls/vote/${pollId}`, { optionIndex: optIndex });
      toast.success('Vote recorded ✓');
      fetchPolls(); // refresh
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to vote');
    }
  };

  const handleDelete = async (pollId) => {
    try {
      await api.delete(`/polls/${pollId}`);
      toast.success('Poll deleted');
      setPolls(polls.filter(p => p._id !== pollId));
    } catch (err) {
      toast.error('Failed to delete poll');
    }
  };

  const submitPoll = async (e) => {
    e.preventDefault();
    if(!newPoll.question || newPoll.options.some(o => !o.trim())) return toast.error('Fill all fields');
    try {
      await api.post('/polls/create', { question: newPoll.question, options: newPoll.options.filter(o => o.trim()) });
      toast.success('Poll created successfully');
      setShowModal(false);
      setNewPoll({ question: '', options: ['', ''] });
      fetchPolls();
    } catch (err) {
      toast.error('Failed to create poll');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-textPrimary">Q&A Polls</h1>
          <p className="text-textSecondary">Voice opinions and learn from statistics</p>
        </div>
        {user?.role === 'student' && (
          <button onClick={() => setShowModal(true)} className="btn-primary">
            <Plus size={18} /> Create Poll
          </button>
        )}
      </div>

      {loading ? (
        <div className="p-8 text-center text-gray-500">Loading polls...</div>
      ) : polls.length === 0 ? (
        <div className="card text-center py-16">
          <BarChart2 size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="font-bold text-lg text-textPrimary">No polls active</h3>
        </div>
      ) : (
        <div className="space-y-6">
          {polls.map(poll => {
            const totalVotes = poll.votes.length;
            const myVote = poll.votes.find(v => v.userId === user._id || v.userId._id === user._id);
            const isMine = poll.createdBy._id === user._id || poll.createdBy === user._id;

            return (
              <div key={poll._id} className="card relative transition-all hover:border-gray-300">
                {isMine && (
                  <button onClick={() => handleDelete(poll._id)} className="absolute top-4 right-4 text-gray-400 hover:text-error transition">
                    <Trash2 size={18} />
                  </button>
                )}
                
                <div className="flex items-center gap-3 mb-4">
                  <img src={poll.createdBy.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(poll.createdBy.name || '')}&background=random`} alt="" className="w-10 h-10 rounded-full" />
                  <div>
                    <h4 className="font-semibold text-textPrimary text-sm">{poll.createdBy.name}</h4>
                    <span className="text-xs text-textSecondary flex items-center gap-1">
                       <Clock size={12} /> {formatDistanceToNow(new Date(poll.createdAt))} ago
                    </span>
                  </div>
                </div>

                <h3 className="text-xl font-bold text-textPrimary mb-6">{poll.question}</h3>

                <div className="space-y-3">
                  {poll.options.map((opt, idx) => {
                    const votesForOpt = poll.votes.filter(v => v.optionIndex === idx).length;
                    const percentage = totalVotes === 0 ? 0 : Math.round((votesForOpt / totalVotes) * 100);
                    const isSelected = myVote?.optionIndex === idx;

                    return (
                      <div 
                        key={idx} 
                        onClick={() => !myVote && user.role === 'alumni' && handleVote(poll._id, idx)}
                        className={`relative rounded-btn overflow-hidden border p-4 flex justify-between items-center transition-all ${
                          !myVote && user.role === 'alumni' ? 'cursor-pointer hover:border-primary hover:bg-blue-50/50' : 'cursor-default'
                        } ${isSelected ? 'border-primary border-2 bg-blue-50/20' : 'border-gray-200 bg-white'}`}
                      >
                        {/* Progress Background */}
                        {(totalVotes > 0) && (
                           <div className="absolute top-0 left-0 bottom-0 bg-blue-100/50 transition-all duration-1000" style={{ width: `${percentage}%` }}></div>
                        )}
                        
                        <div className="relative z-10 flex items-center gap-2 font-medium text-textPrimary">
                          {isSelected && <span className="text-primary"><Check size={16} /></span>}
                          {opt}
                        </div>
                        <div className="relative z-10 text-sm text-textSecondary font-semibold">
                          {(myVote || user.role === 'student' || isMine) && `${percentage}% (${votesForOpt})`}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 text-xs font-semibold text-textSecondary border-t pt-4">
                  Total Votes: {totalVotes}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Creating */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-card w-full max-w-md p-6 relative">
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-textPrimary">
              <X size={20} />
            </button>
            <h2 className="text-xl font-bold mb-4">Create Poll</h2>
            <form onSubmit={submitPoll} className="space-y-4">
              <input type="text" placeholder="Poll Question" value={newPoll.question} onChange={e => setNewPoll({...newPoll, question: e.target.value})} className="w-full p-3 border rounded-btn focus:border-primary outline-none font-medium" />
              
              <div className="space-y-2">
                {newPoll.options.map((opt, i) => (
                  <div key={i} className="flex gap-2">
                    <input type="text" placeholder={`Option ${i+1}`} value={opt} onChange={e => {
                       const opts = [...newPoll.options]; opts[i] = e.target.value; setNewPoll({...newPoll, options: opts});
                    }} className="flex-1 p-2 bg-gray-50 border rounded-md outline-none text-sm focus:border-primary" />
                    {i > 1 && (
                      <button type="button" onClick={() => setNewPoll({...newPoll, options: newPoll.options.filter((_, idx) => idx !== i)})} className="p-2 text-error hover:bg-red-50 rounded"><X size={16} /></button>
                    )}
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => setNewPoll({...newPoll, options: [...newPoll.options, '']})} className="w-full py-2 border-2 border-dashed border-gray-300 text-textSecondary font-medium rounded-btn text-sm hover:border-primary hover:text-primary transition-colors">
                + Add Option
              </button>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-gray-100 text-textPrimary py-2.5 font-medium rounded-btn hover:bg-gray-200">Cancel</button>
                <button type="submit" className="flex-1 bg-primary text-white py-2.5 font-medium rounded-btn hover:bg-blue-700">Submit Poll</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Polls;
