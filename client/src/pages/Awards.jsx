import React, { useState, useEffect } from 'react';
import { Award as AwardIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api';

const Awards = () => {
  const [awards, setAwards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('Top Mentor');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/awards').then(res => {
      setAwards(res.data);
      setLoading(false);
    }).catch(err => {
      toast.error('Failed to load leaderboard');
      setLoading(false);
    });
  }, []);

  const filteredAwards = awards.filter(a => a.category === tab);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-textPrimary mb-2 flex items-center justify-center gap-2">
          <AwardIcon size={32} className="text-yellow-500" /> Platform Leaderboards
        </h1>
        <p className="text-textSecondary">Recognizing our highest contributors</p>
      </div>

      <div className="flex justify-center border-b border-borderColor">
        {['Top Mentor', 'Active Alumni', 'Rising Student'].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-6 py-3 font-medium transition relative ${tab === t ? 'text-primary' : 'text-gray-500 hover:text-gray-800'}`}
          >
            {t}
            {tab === t && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t-full"></div>}
          </button>
        ))}
      </div>

      {loading ? ( <div className="text-center p-8">Loading awards...</div> ) : (
        <div className="space-y-4">
          {filteredAwards.length === 0 ? (
             <div className="text-center py-12 text-gray-400">No awards in this category yet.</div>
          ) : (
            filteredAwards.map((award, idx) => {
              const borderStyles = idx === 0 ? 'border-yellow-400/50 bg-yellow-50/20' : idx === 1 ? 'border-gray-300 bg-gray-50/50' : idx === 2 ? 'border-orange-300/50 bg-orange-50/20' : 'border-gray-100 bg-white';
              const rankIndicator = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;

              return (
                <div key={award._id} className={`card py-3 px-6 border-2 flex items-center gap-4 transition hover:bg-gray-50 cursor-pointer ${borderStyles}`} onClick={() => navigate(`/profile/${award.userId._id}`)}>
                  <div className="w-8 font-bold text-lg text-center text-textSecondary shrink-0">{rankIndicator}</div>
                  
                  <img src={award.userId.profilePic || `https://ui-avatars.com/api/?name=${award.userId.name}&background=random`} alt="" className="w-12 h-12 rounded-full border shadow-sm" />
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-textPrimary truncate">{award.userId.name}</h3>
                    <p className="text-xs text-textSecondary capitalize">{award.userId.role}</p>
                  </div>
                  
                  <div className="text-right">
                    <span className="font-medium text-primary text-sm block">{award.title}</span>
                    <span className="text-[10px] text-gray-400">{new Date(award.awardedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
export default Awards;
