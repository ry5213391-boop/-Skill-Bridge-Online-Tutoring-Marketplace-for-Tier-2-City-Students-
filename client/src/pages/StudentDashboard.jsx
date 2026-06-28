import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import { Calendar, Wallet, User, MessageCircle, Star, Trash2, ArrowUpRight, CheckCircle2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function StudentDashboard() {
  const { user, updateProfileDetails } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);

  const [activeTab, setActiveTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [savedTutors, setSavedTutors] = useState([]);
  const [progress, setProgress] = useState({});
  const [achievements, setAchievements] = useState([]);

  // Wallet load state
  const [loadAmount, setLoadAmount] = useState('');

  // Profile Form states
  const [editName, setEditName] = useState(user?.name || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '');
  const [editCity, setEditCity] = useState(user?.city || '');

  // Messaging States
  const [conversations, setConversations] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  const fetchStudentData = async () => {
    try {
      const bRes = await axios.get('/bookings/student');
      setBookings(bRes.data);

      const pRes = await axios.get('/auth/profile');
      setWalletBalance(pRes.data.profileDetails?.walletBalance || 0);
      setSavedTutors(pRes.data.profileDetails?.savedTutors || []);
      setProgress(pRes.data.profileDetails?.progress || {});
      setAchievements(pRes.data.profileDetails?.achievements || []);
    } catch (err) {
      console.error('Error fetching student data:', err);
    }
  };

  const fetchConversations = async () => {
    try {
      const res = await axios.get('/messages/conversations');
      setConversations(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStudentData();
    fetchConversations();
  }, []);

  // Listen for socket messages
  useEffect(() => {
    if (socket) {
      socket.on('receive_private_message', (msg) => {
        if (selectedContact && (msg.sender === selectedContact._id || msg.receiver === selectedContact._id)) {
          setMessages((prev) => [...prev, msg]);
        }
        fetchConversations();
      });

      return () => {
        socket.off('receive_private_message');
      };
    }
  }, [socket, selectedContact]);

  const selectContact = async (contact) => {
    setSelectedContact(contact);
    try {
      const res = await axios.get(`/messages/${contact._id}`);
      setMessages(res.data);
      fetchConversations(); // refresh unread count
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedContact) return;

    const payload = {
      receiverId: selectedContact._id,
      content: newMessage
    };

    try {
      const res = await axios.post('/messages', payload);
      setMessages((prev) => [...prev, res.data]);

      // Emit through socket for real-time delivery
      if (socket) {
        socket.emit('send_private_message', {
          senderId: user.id,
          receiverId: selectedContact._id,
          content: newMessage
        });
      }

      setNewMessage('');
      fetchConversations();
    } catch (err) {
      toast.error('Failed to send message.');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    const res = await updateProfileDetails({ name: editName, phone: editPhone, city: editCity });
    if (res.success) {
      toast.success('Profile credentials updated!');
    } else {
      toast.error(res.message);
    }
  };

  const handleAddWalletBalance = async (e) => {
    e.preventDefault();
    if (!loadAmount || Number(loadAmount) <= 0) return;
    try {
      const res = await axios.post('/general/wallet/add', { amount: loadAmount });
      setWalletBalance(res.data.walletBalance);
      setLoadAmount('');
      toast.success('Funds added successfully to Wallet.');
    } catch (err) {
      toast.error('Failed to load wallet.');
    }
  };

  const handleCancelBooking = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this class and claim a full refund?')) return;
    try {
      await axios.put(`/bookings/cancel/${id}`);
      toast.success('Class session cancelled. Refund credited to wallet.');
      fetchStudentData();
    } catch (err) {
      toast.error('Cancellation failed.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white py-12 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Side: Navigation Links */}
        <div className="lg:col-span-1 glass-panel p-6 rounded-2xl h-fit space-y-4">
          <div className="flex items-center space-x-3 pb-4 border-b border-white/5">
            <img src={user?.avatar} alt={user?.name} className="w-12 h-12 rounded-full border border-blue-500 object-cover" />
            <div>
              <h4 className="font-bold text-sm text-white">{user?.name}</h4>
              <p className="text-[10px] text-gray-500 capitalize">{user?.role} Profile</p>
            </div>
          </div>

          <div className="flex flex-col space-y-2">
            {[
              { id: 'bookings', label: 'Booked Sessions', icon: Calendar },
              { id: 'wallet', label: 'My Wallet', icon: Wallet },
              { id: 'messages', label: 'Chat messages', icon: MessageCircle },
              { id: 'profile', label: 'Edit Profile', icon: User }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition ${activeTab === tab.id ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side: Tab Contents */}
        <div className="lg:col-span-3 space-y-6">
          
          {activeTab === 'bookings' && (
            <div className="glass-panel p-6 rounded-2xl space-y-6">
              <h3 className="text-xl font-bold border-b border-white/5 pb-2">Class Schedule & Bookings</h3>
              {bookings.length > 0 ? (
                <div className="space-y-4">
                  {bookings.map((b) => (
                    <div key={b._id} className="glass-card p-4 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-bold text-white text-sm">{b.subject}</h4>
                          <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${b.status === 'confirmed' ? 'bg-green-500/10 text-green-400 border border-green-500/30' : b.status === 'cancelled' ? 'bg-red-500/10 text-red-400 border border-red-500/30' : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/30'}`}>
                            {b.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400">Tutor: <strong>{b.tutorId?.name}</strong></p>
                        <p className="text-xs text-gray-400">Time: {new Date(b.dateTime).toLocaleString()}</p>
                      </div>
                      
                      <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
                        {b.status === 'confirmed' && (
                          <>
                            <a
                              href={b.meetingLink}
                              target="_blank"
                              rel="noreferrer"
                              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs shadow flex items-center space-x-1"
                            >
                              <span>Join Live Meeting</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </a>
                            <button
                              onClick={() => handleCancelBooking(b._id)}
                              className="p-2 rounded-lg bg-red-600/10 hover:bg-red-600/20 text-red-400 border border-red-500/20 transition"
                              title="Cancel Session"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No bookings scheduled yet. Go to Search to book a class!</p>
              )}
            </div>
          )}

          {activeTab === 'wallet' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-1 glass-panel p-6 rounded-2xl space-y-4 h-fit bg-gradient-to-b from-blue-900/30 to-transparent">
                <p className="text-xs text-gray-400">Available Wallet Balance</p>
                <p className="text-3xl font-black text-blue-400">₹{walletBalance}</p>
                <p className="text-[10px] text-gray-500">Funds are stored securely and refunded automatically on tutor cancellations.</p>
              </div>

              <div className="md:col-span-2 glass-panel p-6 rounded-2xl space-y-4">
                <h4 className="font-bold text-sm text-white">Load Funds into Wallet</h4>
                <form onSubmit={handleAddWalletBalance} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs text-gray-400">Enter Amount (INR)</label>
                    <input
                      type="number"
                      required
                      placeholder="E.g. 500, 1000..."
                      value={loadAmount}
                      onChange={(e) => setLoadAmount(e.target.value)}
                      className="w-full glass-input px-3 py-2.5 rounded-xl text-sm"
                    />
                  </div>
                  <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 font-semibold text-xs transition">
                    Credit Balance
                  </button>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'messages' && (
            <div className="glass-panel p-6 rounded-2xl grid grid-cols-1 md:grid-cols-3 gap-6 h-[500px]">
              
              {/* Active Conversations list */}
              <div className="md:col-span-1 border-r border-white/5 pr-4 overflow-y-auto space-y-2">
                <h4 className="font-bold text-xs text-gray-400 mb-3 uppercase tracking-wider">Conversations</h4>
                {conversations.length > 0 ? conversations.map((conv) => (
                  <button
                    key={conv.contact?._id}
                    onClick={() => selectContact(conv.contact)}
                    className={`w-full text-left p-3 rounded-xl flex items-center space-x-3 transition ${selectedContact?._id === conv.contact?._id ? 'bg-white/5 border border-white/10' : 'hover:bg-white/2'}`}
                  >
                    <img src={conv.contact?.avatar} alt="" className="w-10 h-10 rounded-full object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-white truncate">{conv.contact?.name}</p>
                      <p className="text-[10px] text-gray-400 truncate">{conv.lastMessage || 'Click to chat'}</p>
                    </div>
                    {conv.unreadCount > 0 && (
                      <span className="w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-[9px] font-bold">{conv.unreadCount}</span>
                    )}
                  </button>
                )) : <p className="text-gray-500 text-xs">No active chats.</p>}
              </div>

              {/* Chat messages screen */}
              <div className="md:col-span-2 flex flex-col h-full justify-between">
                {selectedContact ? (
                  <>
                    <div className="flex items-center space-x-3 border-b border-white/5 pb-3">
                      <img src={selectedContact?.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                      <p className="text-xs font-bold text-white">{selectedContact?.name}</p>
                    </div>

                    {/* Messages Body */}
                    <div className="flex-1 overflow-y-auto my-4 space-y-3 pr-2 scrollbar-thin">
                      {messages.map((m, idx) => {
                        const isSender = m.sender === user?.id;
                        return (
                          <div key={idx} className={`flex ${isSender ? 'justify-end' : 'justify-start'}`}>
                            <div className={`p-3 rounded-2xl max-w-xs text-xs leading-relaxed ${isSender ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white/5 border border-white/10 text-gray-300 rounded-tl-none'}`}>
                              <p>{m.content}</p>
                              <span className="text-[9px] opacity-40 block text-right mt-1">{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Chat Send Form */}
                    <form onSubmit={handleSendMessage} className="flex gap-2 border-t border-white/5 pt-3">
                      <input
                        type="text"
                        placeholder="Write a message..."
                        required
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        className="flex-1 glass-input px-3 py-2 rounded-lg text-xs"
                      />
                      <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 font-medium text-xs transition">
                        Send
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-gray-500 space-y-2">
                    <MessageCircle className="w-8 h-8 text-gray-600 animate-pulse" />
                    <p className="text-xs">Select an active contact or go to a tutor profile to start chatting.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="glass-panel p-6 rounded-2xl space-y-6">
              <h3 className="text-xl font-bold border-b border-white/5 pb-2">Profile Information</h3>
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs text-gray-400">Full Name</label>
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full glass-input px-3 py-2.5 rounded-xl text-sm"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-gray-400">Phone</label>
                    <input
                      type="text"
                      required
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full glass-input px-3 py-2.5 rounded-xl text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-gray-400">City / Town</label>
                  <input
                    type="text"
                    required
                    value={editCity}
                    onChange={(e) => setEditCity(e.target.value)}
                    className="w-full glass-input px-3 py-2.5 rounded-xl text-sm"
                  />
                </div>

                <button type="submit" className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 font-semibold text-xs shadow transition">
                  Save Changes
                </button>
              </form>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
