import React, { useState, useEffect, useRef } from 'react';
import { Search, Send, User, ChevronRight, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api';
import { useAuth } from '../AuthContext';
import { formatDistanceToNow } from 'date-fns';

const Messages = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMsg, setInputMsg] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const messagesEndRef = useRef(null);

  // Poll for messages
  useEffect(() => {
    fetchConversations();
    const interval = setInterval(() => {
      if (activeConv) fetchMessages(activeConv.user._id, false);
      fetchConversations(false);
    }, 3000);
    return () => clearInterval(interval);
  }, [activeConv]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => scrollToBottom(), [messages]);

  const fetchConversations = async (loadingIndicator = true) => {
    try {
      const res = await api.get('/messages/conversations');
      setConversations(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMessages = async (userId, loadingIndicator = true) => {
    try {
      const res = await api.get(`/messages/${userId}`);
      setMessages(res.data);
      // mark as read
      await api.put(`/messages/read/${userId}`);
    } catch (err) {
      toast.error('Failed to load messages');
    }
  };

  const handleSelectConv = (conv) => {
    setActiveConv(conv);
    fetchMessages(conv.user._id);
  };

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!inputMsg.trim() || !activeConv) return;
    
    try {
      // Optimistic upate
      const newMsg = {
        _id: Date.now().toString(),
        senderId: user._id,
        receiverId: activeConv.user._id,
        content: inputMsg,
        createdAt: new Date().toISOString()
      };
      setMessages([...messages, newMsg]);
      setInputMsg('');
      
      await api.post('/messages/send', { receiverId: activeConv.user._id, content: inputMsg });
      fetchMessages(activeConv.user._id, false);
    } catch (err) {
      toast.error('Failed to send message');
    }
  };

  const filteredConvs = conversations.filter(c => c.user.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="h-[calc(100vh-120px)] bg-white rounded-card shadow-sm border border-borderColor flex overflow-hidden">
      
      {/* Left Panel - Conversations List */}
      <div className="w-[320px] border-r border-borderColor flex flex-col shrink-0">
        <div className="p-4 border-b border-borderColor">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search conversations..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-btn text-sm focus:outline-none focus:border-primary"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {filteredConvs.length === 0 ? (
            <div className="p-6 text-center text-textSecondary text-sm">No conversations found.</div>
          ) : (
            filteredConvs.map(conv => {
              const isUnread = !conv.lastMessage.isRead && conv.lastMessage.receiverId === user._id;
              const isActive = activeConv?.user._id === conv.user._id;

              return (
                <div 
                  key={conv.user._id}
                  onClick={() => handleSelectConv(conv)}
                  className={`p-4 border-b border-gray-100 flex items-center gap-3 cursor-pointer transition-colors ${
                    isActive ? 'bg-blue-50 border-l-4 border-l-primary' : 'hover:bg-gray-50 border-l-4 border-l-transparent'
                  }`}
                >
                  <img src={conv.user.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(conv.user.name)}&background=random`} alt="" className="w-10 h-10 rounded-full" />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-0.5">
                      <h4 className={`text-sm font-semibold truncate ${isActive ? 'text-primary' : 'text-textPrimary'}`}>{conv.user.name}</h4>
                      <span className="text-[10px] text-gray-400 shrink-0">
                        {formatDistanceToNow(new Date(conv.lastMessage.createdAt))}
                      </span>
                    </div>
                    <p className={`text-xs truncate ${isUnread ? 'text-textPrimary font-semibold' : 'text-textSecondary'}`}>
                      {conv.lastMessage.senderId === user._id ? 'You: ' : ''}{conv.lastMessage.content}
                    </p>
                  </div>
                  {isUnread && <div className="w-2.5 h-2.5 bg-primary rounded-full shrink-0"></div>}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Panel - Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-gray-50/50">
        {!activeConv ? (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
            <MessageSquare size={48} className="mb-4 text-gray-200" />
            <p className="font-medium text-lg text-textSecondary">Select a conversation</p>
            <p className="text-sm">Start chatting with your network</p>
          </div>
        ) : (
          <>
            {/* Chat Top Bar */}
            <div className="h-16 px-6 bg-white border-b border-borderColor flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <img src={activeConv.user.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(activeConv.user.name)}&background=random`} alt="" className="w-10 h-10 rounded-full" />
                <div>
                  <h3 className="font-bold text-textPrimary">{activeConv.user.name}</h3>
                  <p className="text-xs text-textSecondary capitalize">{activeConv.user.role}</p>
                </div>
              </div>
              <button 
                onClick={() => navigate(`/profile/${activeConv.user._id}`)}
                className="text-sm text-primary hover:underline font-medium"
              >
                View Profile
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 p-6 overflow-y-auto custom-scrollbar flex flex-col gap-4">
              {messages.map((msg, idx) => {
                const isMine = msg.senderId === user._id || msg.senderId._id === user._id;
                return (
                  <div key={msg._id || idx} className={`flex flex-col max-w-[70%] ${isMine ? 'self-end items-end' : 'self-start items-start'}`}>
                    <div className={`px-4 py-2.5 rounded-2xl ${isMine ? 'bg-primary text-white rounded-br-sm' : 'bg-white border border-gray-200 text-textPrimary rounded-bl-sm shadow-sm'}`}>
                      <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                    </div>
                    <span className="text-[10px] text-gray-400 mt-1 px-1">
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Chat Input */}
            <div className="p-4 bg-white border-t border-borderColor shrink-0">
              <form onSubmit={handleSend} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={inputMsg}
                  onChange={(e) => setInputMsg(e.target.value)}
                  className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-5 py-2.5 outline-none focus:border-primary focus:bg-white text-sm"
                />
                <button 
                  type="submit" 
                  disabled={!inputMsg.trim()}
                  className="w-10 h-10 flex shrink-0 items-center justify-center bg-primary text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Send size={18} className="ml-1" />
                </button>
              </form>
            </div>
          </>
        )}
      </div>

    </div>
  );
};

export default Messages;
