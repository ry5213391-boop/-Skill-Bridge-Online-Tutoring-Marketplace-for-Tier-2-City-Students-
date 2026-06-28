import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import { IndianRupee, Calendar, User, MessageCircle, FileText, CheckCircle2, AlertCircle, Clock, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TutorDashboard() {
  const { user, updateProfileDetails } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);

  const [activeTab, setActiveTab] = useState('analytics');
  const [stats, setStats] = useState({ totalEarnings: 0, totalBookings: 0, pendingBookings: 0, completedBookings: 0, upcomingBookings: 0 });
  const [bookings, setBookings] = useState([]);
  const [availability, setAvailability] = useState([]);

  // Verification Form states
  const [resumeUrl, setResumeUrl] = useState('');
  const [degreeUrl, setDegreeUrl] = useState('');
  const [demoVideoUrl, setDemoVideoUrl] = useState('');
  const [verificationStatus, setVerificationStatus] = useState('unverified');

  // Biography update
  const [bio, setBio] = useState('');
  const [teachingStyle, setTeachingStyle] = useState('');
  const [hourlyRate, setHourlyRate] = useState(300);

  // Chat States
  const [conversations, setConversations] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  const fetchTutorData = async () => {
    try {
      const res = await axios.get('/tutors/analytics');
      setStats(res.data.stats);
      setBookings(res.data.bookings);

      const pRes = await axios.get('/auth/profile');
      setAvailability(pRes.data.profileDetails?.availability || []);
      setVerificationStatus(pRes.data.profileDetails?.verificationStatus || 'unverified');
      setResumeUrl(pRes.data.profileDetails?.documents?.resumeUrl || '');
      setDegreeUrl(pRes.data.profileDetails?.documents?.degreeUrl || '');
      setDemoVideoUrl(pRes.data.profileDetails?.documents?.demoVideoUrl || '');
      setBio(pRes.data.profileDetails?.bio || '');
      setTeachingStyle(pRes.data.profileDetails?.teachingStyle || '');
      setHourlyRate(pRes.data.profileDetails?.hourlyRate || 300);
    } catch (err) {
      console.error(err);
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
    fetchTutorData();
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
      fetchConversations();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedContact) return;

    try {
      const res = await axios.post('/messages', { receiverId: selectedContact._id, content: newMessage });
      setMessages((prev) => [...prev, res.data]);

      if (socket) {
        socket.emit('send_private_message', { senderId: user.id, receiverId: selectedContact._id, content: newMessage });
      }

      setNewMessage('');
      fetchConversations();
    } catch (err) {
      toast.error('Failed to send message.');
    }
  };

  const handleCompleteBooking = async (id) => {
    try {
      await axios.put(`/bookings/complete/${id}`);
      toast.success('Class marked as completed! Achievements and progress updated.');
      fetchTutorData();
    } catch (err) {
      toast.error('Failed to update status.');
    }
  };

  const handleVerificationSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('/tutors/upload-docs', { resumeUrl, degreeUrl, demoVideoUrl });
      setVerificationStatus(res.data.verificationStatus);
      toast.success('Credentials submitted for admin review.');
    } catch (err) {
      toast.error('Failed to submit docs.');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    const res = await updateProfileDetails({ bio, teachingStyle, hourlyRate });
    if (res.success) {
      toast.success('Bio and rates updated!');
    } else {
      toast.error(res.message);
    }
  };

  // Add a slot to active day availability
  const handleAddSlot = (dayIndex, start, end) => {
    const updated = [...availability];
    updated[dayIndex].slots.push({ start, end, isBooked: false });
    setAvailability(updated);
  };

  const handleSaveAvailability = async () => {
    try {
      const res = await axios.put('/tutors/availability', { availability });
      setAvailability(res.data.availability);
      toast.success('Availability calendar slots updated!');
    } catch (err) {
      toast.error('Failed to save calendar availability.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white py-12 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Navigation Bar */}
        <div className="lg:col-span-1 glass-panel p-6 rounded-2xl h-fit space-y-4">
          <div className="flex items-center space-x-3 pb-4 border-b border-white/5">
            <img src={user?.avatar} alt={user?.name} className="w-12 h-12 rounded-full border border-purple-500 object-cover" />
            <div>
              <h4 className="font-bold text-sm text-white">{user?.name}</h4>
              <p className="text-[10px] text-gray-500 capitalize">Verified {user?.role}</p>
            </div>
          </div>

          <div className="flex flex-col space-y-2">
            {[
              { id: 'analytics', label: 'Dashboard Analytics', icon: IndianRupee },
              { id: 'availability', label: 'Availability Calendar', icon: Clock },
              { id: 'verification', label: 'Verify Credentials', icon: FileText },
              { id: 'messages', label: 'Student Messages', icon: MessageCircle },
              { id: 'profile', label: 'Edit Profile & Bios', icon: User }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition ${activeTab === tab.id ? 'bg-purple-600 text-white shadow' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Tab panels */}
        <div className="lg:col-span-3 space-y-6">
          
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              {/* Stats Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="glass-panel p-6 rounded-2xl space-y-2 bg-gradient-to-b from-blue-900/20 to-transparent">
                  <p className="text-xs text-gray-400">Total Earnings</p>
                  <p className="text-3xl font-black text-blue-400">₹{stats.totalEarnings}</p>
                </div>
                <div className="glass-panel p-6 rounded-2xl space-y-2">
                  <p className="text-xs text-gray-400">Bookings Scheduled</p>
                  <p className="text-3xl font-black text-purple-400">{stats.totalBookings}</p>
                </div>
                <div className="glass-panel p-6 rounded-2xl space-y-2">
                  <p className="text-xs text-gray-400">Lessons Completed</p>
                  <p className="text-3xl font-black text-green-400">{stats.completedBookings}</p>
                </div>
              </div>

              {/* Booking List */}
              <div className="glass-panel p-6 rounded-2xl space-y-4">
                <h3 className="text-lg font-bold border-b border-white/5 pb-2">Upcoming & Past Lessons</h3>
                {bookings.length > 0 ? (
                  <div className="space-y-3">
                    {bookings.map((b) => (
                      <div key={b._id} className="glass-card p-4 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-white">{b.subject} Class</p>
                          <p className="text-xs text-gray-400">Student: <strong>{b.studentId?.name}</strong></p>
                          <p className="text-[10px] text-gray-500">{new Date(b.dateTime).toLocaleString()}</p>
                        </div>
                        <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
                          {b.status === 'confirmed' && (
                            <button
                              onClick={() => handleCompleteBooking(b._id)}
                              className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-500 text-white font-medium text-xs shadow transition"
                            >
                              Mark Completed
                            </button>
                          )}
                          <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${b.status === 'completed' ? 'bg-green-500/10 text-green-400 border border-green-500/30' : b.status === 'cancelled' ? 'bg-red-500/10 text-red-400 border border-red-500/30' : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/30'}`}>
                            {b.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-xs">No slots booked by students yet.</p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'availability' && (
            <div className="glass-panel p-6 rounded-2xl space-y-6">
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <h3 className="text-lg font-bold">Configure Availability Calendar</h3>
                <button onClick={handleSaveAvailability} className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-medium transition">
                  Save Changes
                </button>
              </div>

              <div className="space-y-6">
                {availability.map((av, dayIdx) => (
                  <div key={av.day} className="space-y-3 bg-white/2 p-4 rounded-xl border border-white/5">
                    <div className="flex justify-between items-center">
                      <h4 className="font-bold text-sm text-purple-400">{av.day}</h4>
                      <button
                        onClick={() => handleAddSlot(dayIdx, '09:00', '10:00')}
                        className="text-xs text-blue-400 hover:underline"
                      >
                        + Add Slot
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {av.slots.map((slot, idx) => (
                        <div key={idx} className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center space-x-2 ${slot.isBooked ? 'bg-gray-800/40 border-white/5 text-gray-500' : 'bg-white/5 border-white/10 text-gray-300'}`}>
                          <span>{slot.start} - {slot.end}</span>
                          {!slot.isBooked && (
                            <button
                              onClick={() => {
                                const updated = [...availability];
                                updated[dayIdx].slots.splice(idx, 1);
                                setAvailability(updated);
                              }}
                              className="text-red-400 hover:text-red-300 ml-1 font-bold"
                            >
                              ×
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'verification' && (
            <div className="glass-panel p-6 rounded-2xl space-y-6">
              <h3 className="text-xl font-bold border-b border-white/5 pb-2">Upload Profile Verification Documents</h3>
              
              <div className="flex items-center space-x-3 p-4 rounded-xl bg-purple-950/20 border border-purple-500/20">
                {verificationStatus === 'approved' ? (
                  <>
                    <CheckCircle2 className="w-6 h-6 text-green-500" />
                    <div>
                      <p className="text-sm font-semibold text-white">Verification Status: APPROVED</p>
                      <p className="text-xs text-gray-400">Your credentials have been audited and you are listed publically.</p>
                    </div>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-6 h-6 text-yellow-500" />
                    <div>
                      <p className="text-sm font-semibold text-white">Verification Status: {verificationStatus.toUpperCase()}</p>
                      <p className="text-xs text-gray-400">Submit your degrees/credentials below for admin verification.</p>
                    </div>
                  </>
                )}
              </div>

              <form onSubmit={handleVerificationSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs text-gray-400">Resume / CV Link</label>
                  <input
                    type="text"
                    required
                    placeholder="https://drive.google.com/resume-mock"
                    value={resumeUrl}
                    onChange={(e) => setResumeUrl(e.target.value)}
                    className="w-full glass-input px-3 py-2.5 rounded-xl text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-gray-400">Degree Certificate URL</label>
                  <input
                    type="text"
                    required
                    placeholder="https://drive.google.com/degree-mock"
                    value={degreeUrl}
                    onChange={(e) => setDegreeUrl(e.target.value)}
                    className="w-full glass-input px-3 py-2.5 rounded-xl text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-gray-400">Demo Lecture Video Link</label>
                  <input
                    type="text"
                    placeholder="https://youtube.com/demo-lecture-mock"
                    value={demoVideoUrl}
                    onChange={(e) => setDemoVideoUrl(e.target.value)}
                    className="w-full glass-input px-3 py-2.5 rounded-xl text-xs"
                  />
                </div>
                <button type="submit" className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-semibold text-xs shadow transition">
                  Submit Credentials
                </button>
              </form>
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
                      <span className="w-5 h-5 bg-purple-600 text-white rounded-full flex items-center justify-center text-[9px] font-bold">{conv.unreadCount}</span>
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
                            <div className={`p-3 rounded-2xl max-w-xs text-xs leading-relaxed ${isSender ? 'bg-purple-600 text-white rounded-tr-none' : 'bg-white/5 border border-white/10 text-gray-300 rounded-tl-none'}`}>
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
                      <button type="submit" className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 font-medium text-xs transition">
                        Send
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-gray-500 space-y-2">
                    <MessageCircle className="w-8 h-8 text-gray-600 animate-pulse" />
                    <p className="text-xs">Select a student contact from the panel to start chatting.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="glass-panel p-6 rounded-2xl space-y-6">
              <h3 className="text-xl font-bold border-b border-white/5 pb-2">Biography & Teaching Bio</h3>
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs text-gray-400">Bio Statement</label>
                  <textarea
                    required
                    rows="3"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full glass-input p-3 rounded-xl text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-gray-400">Teaching Philosophy / Methodology</label>
                  <textarea
                    required
                    rows="3"
                    value={teachingStyle}
                    onChange={(e) => setTeachingStyle(e.target.value)}
                    className="w-full glass-input p-3 rounded-xl text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-gray-400">Hourly Coaching Rate (₹ / hr)</label>
                  <input
                    type="number"
                    required
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(e.target.value)}
                    className="w-full glass-input px-3 py-2.5 rounded-xl text-sm"
                  />
                </div>

                <button type="submit" className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-semibold text-xs shadow transition">
                  Save Bio
                </button>
              </form>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
