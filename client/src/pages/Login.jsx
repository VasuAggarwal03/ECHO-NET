import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, EyeOff, Eye, Loader2 } from 'lucide-react';
import { useAuth } from '../AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
  const [role, setRole] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const newErrors = {};
    if (!email) {
      newErrors.email = 'This field is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Enter a valid email';
    }
    if (!password) {
      newErrors.password = 'This field is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validate()) {
      try {
        const res = await login({ email, password, role });
        toast.success('Logged in successfully!');
        if(res.user.role !== role) {
           toast.error('No account found for this role');
           return;
        }
        navigate('/');
      } catch (err) {
        toast.error('Invalid email or password');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-[440px] rounded-[12px] shadow-sm p-10 border border-borderColor">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary tracking-tight mb-2">Echonet</h1>
          <h2 className="text-2xl font-semibold text-textPrimary">Welcome Back</h2>
        </div>

        {/* Role Toggle */}
        <div className="flex bg-gray-100 p-1 rounded-btn mb-8">
          <button
            type="button"
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
              role === 'student' ? 'bg-white text-primary shadow-sm' : 'text-textSecondary hover:text-textPrimary'
            }`}
            onClick={() => setRole('student')}
          >
            Student
          </button>
          <button
            type="button"
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
              role === 'alumni' ? 'bg-white text-secondary shadow-sm' : 'text-textSecondary hover:text-textPrimary'
            }`}
            onClick={() => setRole('alumni')}
          >
            Alumni
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail size={18} className="text-gray-400" />
              </div>
              <input
                type="text" // Using text to test custom format validation
                placeholder="Email Address"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors({ ...errors, email: null });
                }}
                className={`w-full pl-10 pr-4 py-3 bg-gray-50 border rounded-btn outline-none transition-all ${
                  errors.email ? 'border-error focus:ring-1 focus:ring-error focus:bg-white' : 'border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary focus:bg-white'
                }`}
              />
            </div>
            {errors.email && <p className="text-error text-xs mt-1 font-medium">{errors.email}</p>}
          </div>

          {/* Password */}
          <div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors({ ...errors, password: null });
                }}
                className={`w-full pl-4 pr-10 py-3 bg-gray-50 border rounded-btn outline-none transition-all ${
                  errors.password ? 'border-error focus:ring-1 focus:ring-error focus:bg-white' : 'border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary focus:bg-white'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <p className="text-error text-xs mt-1 font-medium">{errors.password}</p>}
          </div>

          {/* options */}
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center text-textSecondary cursor-pointer">
              <input type="checkbox" className="mr-2 rounded text-primary focus:ring-primary accent-primary" />
              Remember me
            </label>
            <a href="#" className="text-primary hover:underline font-medium">Forgot password?</a>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-btn text-white font-medium transition-all flex justify-center items-center ${
              role === 'student' ? 'bg-primary hover:bg-blue-700' : 'bg-secondary hover:bg-green-600'
            } disabled:opacity-70`}
          >
            {loading ? <Loader2 className="animate-spin text-white" size={20} /> : 'Login'}
          </button>
        </form>

        <div className="mt-8 text-center text-sm text-textSecondary">
          Don't have an account? <Link to="/register" className="text-primary font-medium hover:underline">Register here</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
