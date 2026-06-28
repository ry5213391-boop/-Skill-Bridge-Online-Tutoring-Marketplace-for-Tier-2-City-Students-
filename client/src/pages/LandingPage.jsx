import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Search, GraduationCap, Users, BookOpen, Star, ArrowRight, CheckCircle2, ChevronDown } from 'lucide-react';

export default function LandingPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredTutors, setFeaturedTutors] = useState([]);
  const [activeFaq, setActiveFaq] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch top 3 tutors for preview
    const fetchTutors = async () => {
      try {
        const res = await axios.get('/tutors?limit=3');
        setFeaturedTutors(res.data.tutors);
      } catch (err) {
        console.error('Error fetching featured tutors:', err);
      }
    };
    fetchTutors();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate(`/search?search=${searchQuery}`);
  };

  const categories = [
    { name: 'Mathematics', count: '120+ Tutors', icon: BookOpen, color: 'from-blue-500 to-indigo-600' },
    { name: 'Physics & Chemistry', count: '90+ Tutors', icon: GraduationCap, color: 'from-purple-500 to-pink-500' },
    { name: 'Computer Programming', count: '150+ Tutors', icon: Users, color: 'from-emerald-500 to-teal-600' },
    { name: 'UPSC & Government Exams', count: '80+ Tutors', icon: Star, color: 'from-orange-500 to-amber-600' }
  ];

  const faqs = [
    { q: 'How are tutors verified on Skill Bridge?', a: 'Every tutor undergoes document screening where we verify their educational degrees, identification proof, teaching credentials, and experience before listing.' },
    { q: 'Is there a trial class option?', a: 'Yes! Tutors can schedule a brief 15-minute trial session through our internal chat for free to align on class goals.' },
    { q: 'What payment modes are supported?', a: 'We support local wallets, UPI options (simulated Razorpay / Stripe), and custom wallet load system so students from smaller towns can participate easily.' }
  ];

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white">
      {/* Hero Section */}
      <section className="relative pt-24 pb-20 px-6 overflow-hidden">
        {/* Background glow effects */}
        <div className="absolute top-10 left-1/4 w-72 h-72 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-1/4 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl" />

        <div className="max-w-7xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-6"
          >
            <span className="px-4 py-1.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase tracking-widest inline-block">
              🇮🇳 Empowering Tier-2 & Tier-3 City Students
            </span>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight max-w-4xl mx-auto">
              Find Affordable, Expert Tutors From Your{' '}
              <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500 bg-clip-text text-transparent">
                Own Neighborhood
              </span>
            </h1>
            <p className="text-gray-400 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed">
              Skill Bridge connects aspiring students with qualified tutors starting as low as ₹300/hour. Get personalized online mentoring designed for your school, college, or competitive exams.
            </p>
          </motion.div>

          {/* Search Bar Widget */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-10 max-w-2xl mx-auto"
          >
            <form onSubmit={handleSearchSubmit} className="glass-panel p-2 rounded-2xl flex flex-col sm:flex-row gap-2 shadow-2xl">
              <div className="flex-1 flex items-center px-3 gap-2">
                <Search className="text-gray-400 w-5 h-5 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search by subject, tutor name, or city (e.g. Mathematics, Python, Patna)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent border-0 outline-none text-white text-sm w-full py-3"
                />
              </div>
              <button type="submit" className="px-8 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-medium shadow-lg transition flex items-center justify-center gap-2">
                <span>Find Tutors</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </motion.div>

          {/* Counter Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-5xl mx-auto border-t border-white/5 pt-12">
            {[
              { val: '1,500+', label: 'Active Students' },
              { val: '250+', label: 'Verified Tutors' },
              { val: '10,000+', label: 'Hours Completed' },
              { val: '98%', label: 'Satisfied Parents' }
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <h3 className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">{stat.val}</h3>
                <p className="text-gray-400 text-sm mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold">Popular Exam & Subject Categories</h2>
          <p className="text-gray-400 mt-2">Tailored programs designed to match regional board curricula & national exams</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat, i) => {
            const Icon = cat.icon;
            return (
              <div key={i} className="glass-card p-6 rounded-2xl relative overflow-hidden group cursor-pointer" onClick={() => navigate(`/search?subject=${cat.name}`)}>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${cat.color} flex items-center justify-center mb-4`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white group-hover:text-blue-400 transition">{cat.name}</h3>
                <p className="text-gray-400 text-sm mt-1">{cat.count}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Tutors */}
      <section className="py-20 px-6 bg-white/2">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-bold">Featured Regional Experts</h2>
              <p className="text-gray-400 mt-2">Verified tutors leading classes in Tier-2/3 cities</p>
            </div>
            <Link to="/search" className="text-blue-400 hover:text-blue-300 flex items-center space-x-1 text-sm font-medium transition">
              <span>View All Tutors</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredTutors.map((tutor) => (
              <div key={tutor._id} className="glass-card rounded-2xl overflow-hidden flex flex-col">
                <div className="p-6 flex-1 space-y-4">
                  <div className="flex items-center space-x-4">
                    <img src={tutor.userId?.avatar} alt={tutor.userId?.name} className="w-14 h-14 rounded-full border border-purple-500/30 object-cover" />
                    <div>
                      <h3 className="text-lg font-bold text-white">{tutor.userId?.name}</h3>
                      <p className="text-gray-400 text-xs">{tutor.userId?.city}</p>
                    </div>
                  </div>

                  <p className="text-gray-300 text-sm line-clamp-3 leading-relaxed">
                    {tutor.bio}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {tutor.subjects.slice(0, 3).map((sub, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-xs text-gray-300">{sub}</span>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-white/3 border-t border-white/5 flex justify-between items-center">
                  <div>
                    <p className="text-xs text-gray-400">Hourly Rate</p>
                    <p className="text-lg font-bold text-blue-400">₹{tutor.hourlyRate}</p>
                  </div>
                  <Link to={`/tutor/${tutor.userId?._id}`} className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs shadow transition">
                    View Profile
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6 max-w-7xl mx-auto" id="how-it-works">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold">Getting Started is Simple</h2>
          <p className="text-gray-400 mt-2">Connecting students and mentors in 3 basic steps</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
          {[
            { step: '01', title: 'Search & Compare', desc: 'Browse verified tutors in your city based on your target subject, board, and price budget.' },
            { step: '02', title: 'Schedule a Session', desc: 'Pick a comfortable time slot from the tutor’s active availability calendar instantly.' },
            { step: '03', title: 'Start Learning', desc: 'Join online video sessions via Jitsi/Google Meet right from your dashboard.' }
          ].map((item, i) => (
            <div key={i} className="glass-panel p-8 rounded-2xl text-center relative border border-white/5 shadow-xl">
              <span className="absolute top-4 right-6 text-6xl font-black bg-gradient-to-b from-blue-500/10 to-transparent bg-clip-text text-transparent">{item.step}</span>
              <h3 className="text-xl font-bold mt-4 mb-2 text-white">{item.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Become a Tutor CTA */}
      <section className="py-16 px-6 max-w-7xl mx-auto">
        <div className="glass-panel p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-blue-900/40 via-purple-900/40 to-transparent border border-blue-500/20 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4">
            <h2 className="text-3xl font-bold">Earn Extra Income. Become a Tutor.</h2>
            <p className="text-gray-400 text-sm sm:text-base max-w-xl">
              Are you an expert educator, college student, or school senior? Teach students in regional languages and make a difference. Set your own hours and rates.
            </p>
          </div>
          <Link to="/register?role=tutor" className="px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg transition flex-shrink-0 text-center">
            Apply as Tutor
          </Link>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-6 max-w-4xl mx-auto" id="faqs">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold">Frequently Asked Questions</h2>
          <p className="text-gray-400 mt-2">Clear your doubts about tutor scheduling and billing</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div key={i} className="glass-panel rounded-xl overflow-hidden border border-white/5">
              <button
                onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                className="w-full p-5 flex justify-between items-center text-left hover:bg-white/2 transition font-medium text-white"
              >
                <span>{faq.q}</span>
                <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${activeFaq === i ? 'rotate-180' : ''}`} />
              </button>
              {activeFaq === i && (
                <div className="p-5 border-t border-white/5 text-gray-400 text-sm leading-relaxed bg-white/1">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-20 px-6 text-center max-w-3xl mx-auto">
        <h2 className="text-2xl sm:text-3xl font-bold">Subscribe to our newsletter</h2>
        <p className="text-gray-400 mt-2 text-sm">Get educational guides, learning strategies, and tutor notifications weekly.</p>
        <form onSubmit={(e) => { e.preventDefault(); toast.success('Subscribed successfully!'); }} className="mt-8 flex flex-col sm:flex-row gap-3">
          <input
            type="email"
            placeholder="Enter your email address..."
            required
            className="flex-1 px-5 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 outline-none focus:border-blue-500 transition text-sm"
          />
          <button type="submit" className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium transition text-sm">
            Subscribe
          </button>
        </form>
      </section>
    </div>
  );
}
