import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { MapPin, Star, Calendar, Clock, BookOpen, MessageCircle, Heart, ChevronRight, ShieldCheck, Video } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TutorProfilePage() {
  const { id } = useParams(); // tutor's user ID
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [tutor, setTutor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Booking states
  const [selectedDay, setSelectedDay] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookingSubject, setBookingSubject] = useState('');
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('wallet');

  // Review states
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');

  // Chat launch state
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');

  const fetchTutorDetails = async () => {
    try {
      const res = await axios.get(`/tutors/profile/${id}`);
      setTutor(res.data.tutor);
      setReviews(res.data.reviews);
      if (res.data.tutor.availability?.length > 0) {
        setSelectedDay(res.data.tutor.availability[0].day);
      }
      if (res.data.tutor.subjects?.length > 0) {
        setBookingSubject(res.data.tutor.subjects[0]);
      }
    } catch (err) {
      console.error('Error fetching tutor details:', err);
      toast.error('Failed to load tutor profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTutorDetails();
  }, [id]);

  const handleBookSession = async () => {
    if (!user) {
      toast.error('Please log in as a student to book a session.');
      navigate('/login');
      return;
    }
    if (user.role !== 'student') {
      toast.error('Only students can book tutoring sessions.');
      return;
    }
    if (!selectedSlot) {
      toast.error('Please select an available time slot.');
      return;
    }

    try {
      // Calculate datetime slot
      const dateTime = new Date();
      dateTime.setDate(dateTime.getDate() + 2); // Set slot for 2 days later demo
      const [startHour, startMin] = selectedSlot.start.split(':');
      dateTime.setHours(Number(startHour), Number(startMin), 0, 0);

      const bookingPayload = {
        tutorId: id,
        subject: bookingSubject,
        dateTime,
        duration: 60,
        price: tutor.hourlyRate,
        paymentMethod
      };

      const res = await axios.post('/bookings', bookingPayload);
      toast.success(res.data.message || 'Booking successful!');
      setIsBookingModalOpen(false);
      navigate('/dashboard/student');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Booking failed.');
    }
  };

  const handlePostReview = async (e) => {
    e.preventDefault();
    if (!user || user.role !== 'student') {
      toast.error('Only registered students can leave reviews.');
      return;
    }
    try {
      await axios.post('/tutors/review', {
        tutorId: id,
        rating: newRating,
        comment: newComment
      });
      toast.success('Thank you for your review!');
      setNewComment('');
      fetchTutorDetails(); // refresh
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit review.');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please log in to chat with tutors.');
      navigate('/login');
      return;
    }
    try {
      await axios.post('/messages', {
        receiverId: id,
        content: chatMessage
      });
      toast.success('Message sent to tutor!');
      setChatMessage('');
      setIsChatOpen(false);
      navigate(`/dashboard/${user.role}`);
    } catch (error) {
      toast.error('Failed to send message.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500" />
      </div>
    );
  }

  if (!tutor) {
    return (
      <div className="min-h-screen bg-[#0b0f19] text-center py-20 text-gray-400">
        Tutor profile not found.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white py-12 px-6">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left column: Profile info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Card */}
          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-xl" />
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
              <img
                src={tutor.userId?.avatar}
                alt={tutor.userId?.name}
                className="w-24 h-24 rounded-full border-2 border-purple-500/50 object-cover"
              />
              <div className="space-y-2 text-center sm:text-left flex-1">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h1 className="text-2xl font-bold">{tutor.userId?.name}</h1>
                  {tutor.badges.map((b, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/30 text-[10px] text-blue-400 font-semibold">{b}</span>
                  ))}
                  {tutor.verificationStatus === 'approved' && (
                    <span className="flex items-center space-x-1 px-2 py-0.5 rounded bg-green-500/10 border border-green-500/30 text-[10px] text-green-400 font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Verified Profile</span>
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap justify-center sm:justify-start gap-4 text-xs text-gray-400">
                  <span className="flex items-center space-x-1"><MapPin className="w-3.5 h-3.5 text-red-500" /><span>{tutor.userId?.city}</span></span>
                  <span className="flex items-center space-x-1"><Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" /><span>{tutor.ratings.average || '0.0'} ({tutor.ratings.count} reviews)</span></span>
                </div>
                <p className="text-gray-300 text-sm leading-relaxed pt-2">{tutor.bio || 'No biography uploaded yet.'}</p>
              </div>
            </div>
          </div>

          {/* Details Tabs */}
          <div className="glass-panel p-6 rounded-2xl space-y-6">
            <div>
              <h3 className="font-bold text-lg border-b border-white/5 pb-2">Teaching Methodology</h3>
              <p className="text-gray-400 text-sm mt-3 leading-relaxed">{tutor.teachingStyle || 'Standard visual, conceptual coaching.'}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-white mb-3 text-sm flex items-center space-x-2"><BookOpen className="w-4 h-4 text-blue-500" /><span>Education</span></h4>
                {tutor.education?.length > 0 ? tutor.education.map((edu, idx) => (
                  <div key={idx} className="border-l-2 border-blue-500/20 pl-4 py-1 text-sm space-y-1">
                    <p className="font-medium text-white">{edu.degree}</p>
                    <p className="text-gray-400 text-xs">{edu.institution} ({edu.startYear} - {edu.endYear})</p>
                  </div>
                )) : <p className="text-gray-500 text-xs">No academic background listed.</p>}
              </div>

              <div>
                <h4 className="font-semibold text-white mb-3 text-sm flex items-center space-x-2"><ShieldCheck className="w-4 h-4 text-purple-500" /><span>Experience</span></h4>
                {tutor.experience?.length > 0 ? tutor.experience.map((exp, idx) => (
                  <div key={idx} className="border-l-2 border-purple-500/20 pl-4 py-1 text-sm space-y-1">
                    <p className="font-medium text-white">{exp.role}</p>
                    <p className="text-gray-400 text-xs">{exp.company} ({exp.startYear} - {exp.endYear})</p>
                  </div>
                )) : <p className="text-gray-500 text-xs">No job records listed.</p>}
              </div>
            </div>

            <div>
              <h3 className="font-bold text-sm text-white mb-3">Skills & Languages</h3>
              <div className="flex flex-wrap gap-2">
                {tutor.skills.map((s, i) => (
                  <span key={i} className="px-3 py-1 rounded bg-white/5 border border-white/10 text-xs text-gray-300">{s}</span>
                ))}
                {tutor.languages.map((l, i) => (
                  <span key={i} className="px-3 py-1 rounded bg-blue-500/10 border border-blue-500/20 text-xs text-blue-400 font-medium">Speaks: {l}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Reviews List */}
          <div className="glass-panel p-6 rounded-2xl space-y-6">
            <h3 className="font-bold text-lg border-b border-white/5 pb-2">Student Reviews ({reviews.length})</h3>
            
            {/* Post Review Form */}
            {user && user.role === 'student' && (
              <form onSubmit={handlePostReview} className="space-y-4 bg-white/2 p-4 rounded-xl border border-white/5">
                <h4 className="font-medium text-sm text-gray-300">Rate your experience with {tutor.userId?.name}</h4>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button key={star} type="button" onClick={() => setNewRating(star)} className="text-yellow-500 hover:scale-110 transition">
                        <Star className={`w-5 h-5 ${newRating >= star ? 'fill-yellow-500' : ''}`} />
                      </button>
                    ))}
                  </div>
                  <span className="text-xs text-gray-400">Score: {newRating}/5</span>
                </div>
                <textarea
                  placeholder="Share details of your experience (teaching style, class notes, test help)..."
                  required
                  rows="3"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="w-full glass-input p-3 rounded-lg text-sm"
                />
                <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs transition">
                  Submit Feedback
                </button>
              </form>
            )}

            {/* List */}
            <div className="space-y-4">
              {reviews.length > 0 ? reviews.map((review) => (
                <div key={review._id} className="border-b border-white/5 pb-4 last:border-b-0 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <img src={review.studentId?.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                      <div>
                        <p className="text-sm font-semibold text-white">{review.studentId?.name}</p>
                        <p className="text-[10px] text-gray-500">{new Date(review.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1 text-yellow-500">
                      <Star className="w-3.5 h-3.5 fill-yellow-500" />
                      <span className="text-xs font-bold">{review.rating}</span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-300 pl-11">{review.comment}</p>
                </div>
              )) : <p className="text-gray-500 text-xs">No reviews submitted yet.</p>}
            </div>
          </div>
        </div>

        {/* Right column: Availability & Booking widget */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-white/5">
              <div>
                <p className="text-xs text-gray-400">Class Fee</p>
                <p className="text-2xl font-black text-blue-400">₹{tutor.hourlyRate}<span className="text-xs text-gray-500 font-normal"> / hour</span></p>
              </div>
              <span className="flex items-center space-x-1 px-3 py-1 rounded bg-green-500/10 border border-green-500/30 text-xs text-green-400 font-semibold">
                <Video className="w-4 h-4" />
                <span>Live Video Class</span>
              </span>
            </div>

            {/* Select Subject */}
            <div className="space-y-2">
              <label className="text-xs text-gray-400">Select Subject</label>
              <select
                value={bookingSubject}
                onChange={(e) => setBookingSubject(e.target.value)}
                className="w-full glass-input px-3 py-2.5 rounded-lg text-xs"
              >
                {tutor.subjects.map((sub, idx) => (
                  <option key={idx} value={sub}>{sub}</option>
                ))}
              </select>
            </div>

            {/* Calendar Availability */}
            <div className="space-y-3">
              <label className="text-xs text-gray-400 flex items-center space-x-1">
                <Calendar className="w-4 h-4 text-blue-500" />
                <span>Select Availability Day</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {tutor.availability.map((av) => (
                  <button
                    key={av.day}
                    onClick={() => { setSelectedDay(av.day); setSelectedSlot(null); }}
                    className={`py-1.5 rounded-lg text-[10px] font-medium border transition ${selectedDay === av.day ? 'bg-blue-600 border-blue-500 text-white shadow' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'}`}
                  >
                    {av.day}
                  </button>
                ))}
              </div>

              {/* Slot selector */}
              {selectedDay && (
                <div className="space-y-2 pt-2">
                  <p className="text-xs text-gray-400 flex items-center space-x-1">
                    <Clock className="w-4 h-4 text-purple-500" />
                    <span>Select Time Slot</span>
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {tutor.availability.find(av => av.day === selectedDay)?.slots.map((slot, idx) => (
                      <button
                        key={idx}
                        disabled={slot.isBooked}
                        onClick={() => setSelectedSlot(slot)}
                        className={`py-2 rounded-lg text-xs font-semibold border transition ${selectedSlot === slot ? 'bg-purple-600 border-purple-500 text-white' : slot.isBooked ? 'bg-gray-800/20 border-white/5 text-gray-600 cursor-not-allowed' : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'}`}
                      >
                        {slot.start} - {slot.end}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setIsBookingModalOpen(true)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold text-sm shadow-lg transition"
            >
              Book Class Session
            </button>

            <button
              onClick={() => setIsChatOpen(true)}
              className="w-full py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white font-semibold text-sm transition flex items-center justify-center space-x-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Send Message</span>
            </button>
          </div>
        </div>

      </div>

      {/* Booking Checkout Modal */}
      {isBookingModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 rounded-2xl max-w-md w-full space-y-6">
            <h3 className="font-bold text-lg text-white">Book Class - Checkout</h3>

            <div className="space-y-2 text-sm text-gray-400">
              <p><strong className="text-white">Tutor:</strong> {tutor.userId?.name}</p>
              <p><strong className="text-white">Subject:</strong> {bookingSubject}</p>
              <p><strong className="text-white">Day & Slot:</strong> {selectedDay} ({selectedSlot?.start} - {selectedSlot?.end})</p>
              <p><strong className="text-white">Tuition Price:</strong> ₹{tutor.hourlyRate}</p>
            </div>

            <div className="space-y-2">
              <label className="text-xs text-gray-400">Select Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full glass-input px-3 py-2 rounded-lg text-xs"
              >
                <option value="wallet">Skill Bridge Wallet Balance</option>
                <option value="razorpay">Razorpay UPI / NetBanking Simulation</option>
                <option value="stripe">Stripe Cards Checkout simulation</option>
              </select>
            </div>

            <div className="flex space-x-3">
              <button onClick={() => setIsBookingModalOpen(false)} className="flex-1 py-2.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-xs transition">Cancel</button>
              <button onClick={handleBookSession} className="flex-1 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs shadow-md transition">Confirm & Pay</button>
            </div>
          </div>
        </div>
      )}

      {/* Message Modal */}
      {isChatOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 rounded-2xl max-w-md w-full space-y-6">
            <h3 className="font-bold text-lg text-white">Contact {tutor.userId?.name}</h3>
            <form onSubmit={handleSendMessage} className="space-y-4">
              <textarea
                placeholder="Write your message here..."
                required
                rows="4"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                className="w-full glass-input p-3 rounded-lg text-sm"
              />
              <div className="flex space-x-3">
                <button type="button" onClick={() => setIsChatOpen(false)} className="flex-1 py-2.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-xs transition">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs shadow-md transition">Send</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
