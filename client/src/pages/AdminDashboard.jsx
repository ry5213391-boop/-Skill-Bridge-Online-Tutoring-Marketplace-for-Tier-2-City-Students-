import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Shield, Users, CheckCircle2, XCircle, Ban, RefreshCw, BarChart2, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalStudents: 0, totalTutors: 0, totalBookings: 0, totalRevenue: 0, pendingTutorsCount: 0 });
  const [chartData, setChartData] = useState({ labels: [], data: [] });
  const [pendingTutors, setPendingTutors] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [activeSubTab, setActiveSubTab] = useState('tutors'); // 'tutors', 'users', 'bookings'

  const fetchAdminData = async () => {
    try {
      const sRes = await axios.get('/admin/stats');
      setStats(sRes.data.stats);
      setChartData(sRes.data.chartData);

      const pRes = await axios.get('/admin/tutors/pending');
      setPendingTutors(pRes.data);

      const uRes = await axios.get('/admin/users');
      setUsers(uRes.data);

      const bRes = await axios.get('/admin/bookings');
      setBookings(bRes.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load administrative analytics.');
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleApprove = async (id) => {
    try {
      await axios.put(`/admin/tutors/approve/${id}`);
      toast.success('Tutor credentials approved and listed!');
      fetchAdminData();
    } catch (err) {
      toast.error('Approval failed.');
    }
  };

  const handleReject = async (id) => {
    try {
      await axios.put(`/admin/tutors/reject/${id}`);
      toast.error('Tutor profile rejected.');
      fetchAdminData();
    } catch (err) {
      toast.error('Action failed.');
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'suspended' ? 'active' : 'suspended';
    try {
      await axios.put(`/admin/users/status/${id}`, { status: nextStatus });
      toast.success(`User status updated to ${nextStatus}`);
      fetchAdminData();
    } catch (err) {
      toast.error('Failed to update user status.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white py-12 px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Title */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Admin Management Console</h1>
            <p className="text-xs text-gray-500">Superuser access to approve teachers and inspect transactions</p>
          </div>
        </div>

        {/* Global Analytics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { label: 'Total Revenue', value: `₹${stats.totalRevenue}`, icon: DollarSign, color: 'from-emerald-500 to-teal-500' },
            { label: 'Active Students', value: stats.totalStudents, icon: Users, color: 'from-blue-500 to-indigo-500' },
            { label: 'Registered Tutors', value: stats.totalTutors, icon: Users, color: 'from-purple-500 to-pink-500' },
            { label: 'Pending Approvals', value: stats.pendingTutorsCount, icon: BarChart2, color: 'from-amber-500 to-orange-500' }
          ].map((card, i) => {
            const Icon = card.icon;
            return (
              <div key={i} className="glass-panel p-6 rounded-2xl space-y-2 relative overflow-hidden">
                <div className="absolute top-2 right-2 opacity-10"><Icon className="w-12 h-12" /></div>
                <p className="text-xs text-gray-400 font-medium">{card.label}</p>
                <p className="text-3xl font-black text-white">{card.value}</p>
              </div>
            );
          })}
        </div>

        {/* Sub-Tab selector */}
        <div className="flex space-x-4 border-b border-white/5 pb-2">
          {[
            { id: 'tutors', label: `Pending Approvals (${pendingTutors.length})` },
            { id: 'users', label: 'User Directory' },
            { id: 'bookings', label: 'Recent Transactions' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className={`pb-2 text-sm font-semibold border-b-2 transition ${activeSubTab === tab.id ? 'border-purple-500 text-white' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab contents */}
        {activeSubTab === 'tutors' && (
          <div className="glass-panel p-6 rounded-2xl space-y-6">
            <h3 className="text-lg font-bold border-b border-white/5 pb-2">Teacher Approvals Pending Audit</h3>
            {pendingTutors.length > 0 ? (
              <div className="space-y-4">
                {pendingTutors.map((tutor) => (
                  <div key={tutor._id} className="glass-card p-6 rounded-2xl flex flex-col md:flex-row justify-between gap-6">
                    <div className="flex gap-4 items-start">
                      <img src={tutor.userId?.avatar} alt="" className="w-12 h-12 rounded-full object-cover" />
                      <div className="space-y-1">
                        <h4 className="font-bold text-white text-sm">{tutor.userId?.name}</h4>
                        <p className="text-xs text-gray-400">City: <strong>{tutor.userId?.city}</strong> | Phone: {tutor.userId?.phone}</p>
                        <div className="text-xs text-gray-400 space-y-1 pt-2">
                          <p>📄 Resume: <a href={tutor.documents.resumeUrl} target="_blank" rel="noreferrer" className="text-blue-400 underline">Auditing Copy</a></p>
                          <p>🎓 Degree: <a href={tutor.documents.degreeUrl} target="_blank" rel="noreferrer" className="text-purple-400 underline">Auditing Copy</a></p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 md:self-center">
                      <button
                        onClick={() => handleReject(tutor.userId?._id)}
                        className="px-4 py-2 rounded-lg bg-red-600/10 hover:bg-red-600/20 text-red-400 border border-red-500/20 text-xs font-semibold flex items-center space-x-1.5 transition"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Reject</span>
                      </button>
                      <button
                        onClick={() => handleApprove(tutor.userId?._id)}
                        className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-500 text-white text-xs font-semibold flex items-center space-x-1.5 shadow-md transition"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Approve Profile</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-xs">All tutor sign-ups verified.</p>
            )}
          </div>
        )}

        {activeSubTab === 'users' && (
          <div className="glass-panel p-6 rounded-2xl overflow-x-auto">
            <h3 className="text-lg font-bold border-b border-white/5 pb-2 mb-4">User Status & Suspension</h3>
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-gray-400">
                  <th className="pb-3">Name</th>
                  <th className="pb-3">Email</th>
                  <th className="pb-3">Role</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.map((u) => (
                  <tr key={u._id} className="text-gray-300">
                    <td className="py-3.5 flex items-center space-x-2">
                      <img src={u.avatar} alt="" className="w-6 h-6 rounded-full object-cover" />
                      <span>{u.name}</span>
                    </td>
                    <td className="py-3.5">{u.email}</td>
                    <td className="py-3.5 capitalize">{u.role}</td>
                    <td className="py-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${u.status === 'active' ? 'bg-green-500/10 text-green-400 border border-green-500/30' : 'bg-red-500/10 text-red-400 border border-red-500/30'}`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        onClick={() => handleToggleStatus(u._id, u.status)}
                        className={`px-3 py-1.5 rounded-lg border text-[10px] font-semibold transition ${u.status === 'suspended' ? 'bg-green-600/10 text-green-400 border-green-500/20 hover:bg-green-600/20' : 'bg-red-600/10 text-red-400 border-red-500/20 hover:bg-red-600/20'}`}
                      >
                        {u.status === 'suspended' ? 'Reactivate' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeSubTab === 'bookings' && (
          <div className="glass-panel p-6 rounded-2xl overflow-x-auto">
            <h3 className="text-lg font-bold border-b border-white/5 pb-2 mb-4">Transaction Audit Logs</h3>
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-gray-400">
                  <th className="pb-3">Subject</th>
                  <th className="pb-3">Student</th>
                  <th className="pb-3">Tutor</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Price</th>
                  <th className="pb-3 text-right">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {bookings.map((b) => (
                  <tr key={b._id} className="text-gray-300">
                    <td className="py-3.5 font-bold">{b.subject}</td>
                    <td className="py-3.5">{b.studentId?.name}</td>
                    <td className="py-3.5">{b.tutorId?.name}</td>
                    <td className="py-3.5">{new Date(b.dateTime).toLocaleString()}</td>
                    <td className="py-3.5">₹{b.price}</td>
                    <td className="py-3.5 text-right capitalize">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${b.paymentStatus === 'paid' ? 'bg-green-500/10 text-green-400 border border-green-500/30' : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/30'}`}>
                        {b.paymentStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
}
