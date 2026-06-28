import React, { useState, useContext } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Lock, Mail, User, Phone, MapPin, Shield, Check } from 'lucide-react';

export default function AuthPages({ mode }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login, registerStudent, registerTutor, verifyOTP } = useContext(AuthContext);

  // Common Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');

  // Tutor Specific
  const [hourlyRate, setHourlyRate] = useState(350);
  const [subjects, setSubjects] = useState(['Mathematics']);

  // OTP Verification Screen State
  const [otpMode, setOtpMode] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    const res = await login(email, password);
    if (res.success) {
      toast.success('Logged in successfully!');
      navigate('/');
    } else {
      if (res.isVerified === false) {
        toast.error(res.message);
        setPendingEmail(res.email);
        setOtpMode(true);
      } else {
        toast.error(res.message);
      }
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    let res;
    if (mode === 'tutor') {
      res = await registerTutor({ name, email, password, phone, city, hourlyRate, subjects });
    } else {
      res = await registerStudent({ name, email, password, phone, city });
    }

    if (res.success) {
      toast.success('Registration successful! You can now log in.');
      navigate('/login');
    } else {
      toast.error(res.message);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const res = await verifyOTP(pendingEmail, otpCode);
    if (res.success) {
      toast.success('Email verified successfully! Welcome aboard.');
      navigate('/');
    } else {
      toast.error(res.message);
    }
  };

  const subjectList = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'UPSC', 'JEE', 'NEET'];

  const toggleSubject = (sub) => {
    if (subjects.includes(sub)) {
      setSubjects(subjects.filter(s => s !== sub));
    } else {
      setSubjects([...subjects, sub]);
    }
  };

  if (otpMode) {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center py-12 px-6">
        <div className="glass-panel p-8 rounded-3xl max-w-md w-full space-y-6 text-center">
          <div className="w-12 h-12 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center mx-auto text-blue-400">
            <Shield className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white">Email Verification</h2>
            <p className="text-gray-400 text-sm">We have sent a 6-digit OTP code to verify your account registration.</p>
          </div>

          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <input
              type="text"
              placeholder="Enter 6-digit code"
              required
              maxLength="6"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              className="w-full text-center tracking-widest text-lg glass-input px-4 py-3 rounded-xl"
            />
            <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold shadow-lg transition">
              Verify Account
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center py-12 px-6">
      <div className="glass-panel p-8 rounded-3xl max-w-lg w-full space-y-6">
        
        {/* Toggle Login / Register Headers */}
        <div className="text-center space-y-2">
          {mode === 'login' ? (
            <>
              <h2 className="text-3xl font-extrabold text-white">Welcome Back</h2>
              <p className="text-gray-400 text-sm">Log in to access your customized learning dashboards</p>
            </>
          ) : (
            <>
              <h2 className="text-3xl font-extrabold text-white capitalize">Register as {mode}</h2>
              <p className="text-gray-400 text-sm">Join the marketplace and bridge your educational goals</p>
            </>
          )}
        </div>

        {mode === 'login' ? (
          /* Login Form */
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs text-gray-400">Email Address</label>
              <div className="flex items-center glass-input px-3 py-2.5 rounded-xl">
                <Mail className="w-4 h-4 text-gray-500 mr-2 flex-shrink-0" />
                <input
                  type="email"
                  required
                  placeholder="name@student.in / anand@tutor.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-transparent border-0 outline-none text-sm w-full"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-gray-400">Password</label>
              <div className="flex items-center glass-input px-3 py-2.5 rounded-xl">
                <Lock className="w-4 h-4 text-gray-500 mr-2 flex-shrink-0" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-transparent border-0 outline-none text-sm w-full"
                />
              </div>
            </div>

            <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold shadow-lg transition">
              Log In
            </button>
          </form>
        ) : (
          /* Registration Form */
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-gray-400">Full Name</label>
                <div className="flex items-center glass-input px-3 py-2.5 rounded-xl">
                  <User className="w-4 h-4 text-gray-500 mr-2 flex-shrink-0" />
                  <input
                    type="text"
                    required
                    placeholder="Amit Patel"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-transparent border-0 outline-none text-sm w-full"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-gray-400">Email Address</label>
                <div className="flex items-center glass-input px-3 py-2.5 rounded-xl">
                  <Mail className="w-4 h-4 text-gray-500 mr-2 flex-shrink-0" />
                  <input
                    type="email"
                    required
                    placeholder="email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-transparent border-0 outline-none text-sm w-full"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-gray-400">Phone Number</label>
                <div className="flex items-center glass-input px-3 py-2.5 rounded-xl">
                  <Phone className="w-4 h-4 text-gray-500 mr-2 flex-shrink-0" />
                  <input
                    type="text"
                    required
                    placeholder="9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="bg-transparent border-0 outline-none text-sm w-full"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-gray-400">City / Town</label>
                <div className="flex items-center glass-input px-3 py-2.5 rounded-xl">
                  <MapPin className="w-4 h-4 text-gray-500 mr-2 flex-shrink-0" />
                  <input
                    type="text"
                    required
                    placeholder="Patna, Ranchi..."
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="bg-transparent border-0 outline-none text-sm w-full"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-gray-400">Password</label>
              <div className="flex items-center glass-input px-3 py-2.5 rounded-xl">
                <Lock className="w-4 h-4 text-gray-500 mr-2 flex-shrink-0" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-transparent border-0 outline-none text-sm w-full"
                />
              </div>
            </div>

            {/* Tutor specific registration choices */}
            {mode === 'tutor' && (
              <div className="space-y-3 pt-2 border-t border-white/5">
                <div className="space-y-1">
                  <label className="text-xs text-gray-400">Target Hourly Tuition Fee (₹ / hr)</label>
                  <input
                    type="number"
                    required
                    min="100"
                    max="2000"
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(e.target.value)}
                    className="w-full glass-input px-3 py-2 rounded-xl text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs text-gray-400">Subjects of Expertise</label>
                  <div className="flex flex-wrap gap-2">
                    {subjectList.map((sub) => (
                      <button
                        type="button"
                        key={sub}
                        onClick={() => toggleSubject(sub)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center space-x-1.5 transition ${subjects.includes(sub) ? 'bg-purple-600/30 border-purple-500 text-purple-300' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'}`}
                      >
                        {subjects.includes(sub) && <Check className="w-3.5 h-3.5 text-purple-400" />}
                        <span>{sub}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold shadow-lg transition">
              Create Account
            </button>
          </form>
        )}

        <div className="text-center text-xs text-gray-400 pt-2 border-t border-white/5 flex flex-col sm:flex-row justify-center items-center gap-2">
          {mode === 'login' ? (
            <>
              <span>New to Skill Bridge?</span>
              <div className="flex space-x-2 font-medium">
                <button onClick={() => navigate('/register?role=student')} className="text-blue-400 hover:underline">Student Sign Up</button>
                <span>or</span>
                <button onClick={() => navigate('/register?role=tutor')} className="text-purple-400 hover:underline">Tutor Sign Up</button>
              </div>
            </>
          ) : (
            <>
              <span>Already have an account?</span>
              <button onClick={() => navigate('/login')} className="text-blue-400 font-medium hover:underline">Log In</button>
            </>
          )}
        </div>

      </div>
    </div>
  );
}
