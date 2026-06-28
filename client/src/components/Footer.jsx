import React from 'react';
import { BookOpen, Github, Twitter, Linkedin, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-[#080b12] border-t border-white/5 py-12 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* About */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2 text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            <BookOpen className="w-6 h-6 text-blue-500" />
            <span>Skill Bridge</span>
          </div>
          <p className="text-gray-400 text-sm leading-relaxed">
            Bridging the educational gap for Indian Tier-2 & Tier-3 students with affordable, expert mentorship.
          </p>
        </div>

        {/* Categories */}
        <div>
          <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Quick Subjects</h4>
          <ul className="space-y-2 text-sm text-gray-400">
            <li><Link to="/search?subject=Mathematics" className="hover:text-blue-400 transition">Mathematics (JEE/School)</Link></li>
            <li><Link to="/search?subject=Physics" className="hover:text-blue-400 transition">Physics & Chemistry</Link></li>
            <li><Link to="/search?subject=Programming" className="hover:text-blue-400 transition">Computer Coding (Python/JS)</Link></li>
            <li><Link to="/search?subject=UPSC" className="hover:text-blue-400 transition">UPSC & Govt Exams</Link></li>
          </ul>
        </div>

        {/* Links */}
        <div>
          <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Marketplace</h4>
          <ul className="space-y-2 text-sm text-gray-400">
            <li><Link to="/search" className="hover:text-blue-400 transition">Find Tutors</Link></li>
            <li><Link to="/register?role=tutor" className="hover:text-blue-400 transition">Become a Tutor</Link></li>
            <li><a href="#how-it-works" className="hover:text-blue-400 transition">How it Works</a></li>
            <li><a href="#faqs" className="hover:text-blue-400 transition">Frequently Asked Questions</a></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Contact & Support</h4>
          <p className="text-sm text-gray-400 mb-2">Email: ry242887@gmail.com</p>
          <p className="text-sm text-gray-400">Helpline: +91 7753027192</p>
          <div className="flex space-x-4 mt-4">
            <a href="#" className="text-gray-400 hover:text-white transition"><Twitter className="w-5 h-5" /></a>
            <a href="#" className="text-gray-400 hover:text-white transition"><Linkedin className="w-5 h-5" /></a>
            <a href="#" className="text-gray-400 hover:text-white transition"><Github className="w-5 h-5" /></a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto border-t border-white/5 mt-12 pt-6 flex flex-col sm:flex-row justify-between items-center text-sm text-gray-500">
        <p>&copy; {new Date().getFullYear()} Skill Bridge. All rights reserved.</p>
        <p className="flex items-center space-x-1 mt-4 sm:mt-0">
          <span>Made with</span>
          <Heart className="w-4 h-4 text-red-500 fill-red-500" />
          <span>for Tier-2 India</span>
        </p>
      </div>
    </footer>
  );
}
