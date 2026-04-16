import React from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Users, Video, Award } from 'lucide-react';

const Landing = () => {
  return (
    <div className="min-h-screen bg-background font-sans flex flex-col">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 h-[64px] bg-white border-b border-borderColor z-50 flex items-center justify-between px-8">
        <div className="text-2xl font-bold text-primary tracking-tight">Echonet</div>
        <Link to="/login" className="border border-primary text-primary hover:bg-blue-50 transition-colors rounded-btn px-6 py-2 font-medium">
          Login
        </Link>
      </nav>

      <main className="flex-1 mt-[64px]">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-8 py-20 flex flex-col lg:flex-row items-center justify-between gap-12">
          <div className="flex-1 space-y-6">
            <span className="inline-block bg-blue-100 text-primary px-3 py-1 rounded-full text-sm font-medium">
              Smart Student-Alumni Platform
            </span>
            <h1 className="text-5xl lg:text-6xl font-bold text-textPrimary leading-tight">
              Bridge the Gap Between <span className="text-primary">Students</span> & <span className="text-secondary">Alumni</span>
            </h1>
            <p className="text-xl text-textSecondary">
              Connect, learn, and grow with Echonet
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link to="/register?role=student" className="bg-primary text-white px-8 py-3 rounded-btn font-medium hover:bg-blue-700 transition flex items-center justify-center shadow-subtle hover:shadow-md">
                Join as Student
              </Link>
              <Link to="/register?role=alumni" className="bg-secondary text-white px-8 py-3 rounded-btn font-medium hover:bg-green-600 transition flex items-center justify-center shadow-subtle hover:shadow-md">
                Join as Alumni
              </Link>
            </div>
          </div>
          <div className="flex-1 flex justify-center">
            {/* Clean SVG Illustration placeholder using an SVG image from standard UI sets or just standard geometry representing nodes */}
            <svg viewBox="0 0 400 400" className="w-full max-w-md" xmlns="http://www.w3.org/2000/svg">
              <circle cx="200" cy="200" r="150" fill="#f0fdf4" />
              <circle cx="200" cy="200" r="100" fill="#eff6ff" />
              <path d="M150 150 L250 250 M150 250 L250 150 M200 100 L200 300 M100 200 L300 200" stroke="#E2E8F0" strokeWidth="2" strokeDasharray="5,5" />
              <circle cx="150" cy="150" r="15" fill="#2563EB" />
              <circle cx="250" cy="250" r="15" fill="#10B981" />
              <circle cx="150" cy="250" r="15" fill="#2563EB" />
              <circle cx="250" cy="150" r="15" fill="#10B981" />
              <circle cx="200" cy="100" r="15" fill="#2563EB" />
              <circle cx="200" cy="300" r="15" fill="#10B981" />
              <circle cx="100" cy="200" r="15" fill="#2563EB" />
              <circle cx="300" cy="200" r="15" fill="#10B981" />
              <circle cx="200" cy="200" r="25" fill="#1E293B" />
            </svg>
          </div>
        </section>

        {/* Stats Bar */}
        <section className="bg-white border-y border-borderColor py-12">
          <div className="max-w-7xl mx-auto px-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="space-y-2">
              <h2 className="text-4xl font-bold text-primary">76%</h2>
              <p className="text-textSecondary font-medium">students interested in alumni platform</p>
            </div>
            <div className="space-y-2">
              <h2 className="text-4xl font-bold text-primary">38%</h2>
              <p className="text-textSecondary font-medium">students never interact with alumni</p>
            </div>
            <div className="space-y-2">
              <h2 className="text-4xl font-bold text-primary">53%</h2>
              <p className="text-textSecondary font-medium">dissatisfied with current methods</p>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="max-w-7xl mx-auto px-8 py-20">
          <h2 className="text-3xl font-bold text-center text-textPrimary mb-12">Everything you need</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="card hover:-translate-y-1 transition-transform duration-300">
              <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mb-4 text-primary">
                <MessageSquare size={24} />
              </div>
              <h3 className="text-xl font-bold text-textPrimary mb-2">Poll-based Q&A</h3>
              <p className="text-textSecondary">Ask questions securely and get varied opinions through structured polls.</p>
            </div>
            <div className="card hover:-translate-y-1 transition-transform duration-300">
              <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mb-4 text-secondary">
                <Video size={24} />
              </div>
              <h3 className="text-xl font-bold text-textPrimary mb-2">Live Sessions</h3>
              <p className="text-textSecondary">Engage in real-time mentorship and workshops hosted by successful alumni.</p>
            </div>
            <div className="card hover:-translate-y-1 transition-transform duration-300">
              <div className="bg-purple-100 w-12 h-12 rounded-full flex items-center justify-center mb-4 text-purple-600">
                <Users size={24} />
              </div>
              <h3 className="text-xl font-bold text-textPrimary mb-2">Alumni Meets</h3>
              <p className="text-textSecondary">Never miss out on local or virtual gatherings arranged by your network.</p>
            </div>
            <div className="card hover:-translate-y-1 transition-transform duration-300">
              <div className="bg-orange-100 w-12 h-12 rounded-full flex items-center justify-center mb-4 text-orange-500">
                <Award size={24} />
              </div>
              <h3 className="text-xl font-bold text-textPrimary mb-2">Smart Connections</h3>
              <p className="text-textSecondary">Send requests and establish lifelong professional bonds intuitively.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-borderColor py-8 text-center text-textSecondary">
        <p>Echonet &copy; 2024</p>
      </footer>
    </div>
  );
};

export default Landing;
