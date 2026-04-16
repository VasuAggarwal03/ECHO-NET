import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { GraduationCap, Briefcase, ChevronLeft, Upload, Loader2, X } from 'lucide-react';
import { useAuth } from '../AuthContext';
import toast from 'react-hot-toast';

const Register = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { register, loading } = useAuth();

  const [step, setStep] = useState(1);
  const [role, setRole] = useState(null);
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', confirmPassword: '', profilePic: '',
    college: '', course: '', branch: '',
    currentYear: '', batchYear: '', // student
    graduationYear: '', batch: '', company: '', jobTitle: '', domain: '', experience: '', linkedIn: '', // alumni
    skills: [], bio: ''
  });

  const [skillInput, setSkillInput] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const r = params.get('role');
    if (r === 'student' || r === 'alumni') {
      setRole(r);
    }
  }, [location]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const addSkill = (e) => {
    if (e.key === 'Enter' && skillInput.trim() !== '') {
      e.preventDefault();
      if (!formData.skills.includes(skillInput.trim())) {
        setFormData({ ...formData, skills: [...formData.skills, skillInput.trim()] });
      }
      setSkillInput('');
    }
  };

  const removeSkill = (skill) => {
    setFormData({ ...formData, skills: formData.skills.filter(s => s !== skill) });
  };

  const calculateStrength = (pass) => {
    let strength = 0;
    if (pass.length > 5) strength += 25;
    if (pass.length > 8) strength += 25;
    if (/[A-Z]/.test(pass)) strength += 25;
    if (/[0-9]/.test(pass)) strength += 25;
    return strength;
  };

  const handleNextToStep3 = () => {
    if (!formData.name || !formData.email || !formData.password || formData.password !== formData.confirmPassword) {
      toast.error('Please fill required fields correctly');
      return;
    }
    setStep(3);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData, role };
      await register(payload);
      toast.success('Registration successful!');
      navigate('/');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Email already exists or invalid data');
    }
  };

  const renderStep1 = () => (
    <div className="animate-in fade-in zoom-in-95 duration-300">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-primary tracking-tight mb-2">Echonet</h1>
        <h2 className="text-2xl font-semibold text-textPrimary">Who are you?</h2>
      </div>
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div 
          onClick={() => setRole('student')}
          className={`flex-1 p-6 rounded-card border-2 cursor-pointer transition-all hover:-translate-y-1 ${
            role === 'student' ? 'border-primary bg-blue-50/50' : 'border-borderColor bg-white hover:shadow-subtle'
          }`}
        >
          <div className="w-12 h-12 bg-blue-100 text-primary rounded-full flex items-center justify-center mb-4">
            <GraduationCap size={24} />
          </div>
          <h3 className="text-xl font-bold text-textPrimary mb-2">I'm a Student</h3>
          <p className="text-textSecondary text-sm">Looking for mentorship & guidance</p>
        </div>
        <div 
          onClick={() => setRole('alumni')}
          className={`flex-1 p-6 rounded-card border-2 cursor-pointer transition-all hover:-translate-y-1 ${
            role === 'alumni' ? 'border-secondary bg-green-50/50' : 'border-borderColor bg-white hover:shadow-subtle'
          }`}
        >
          <div className="w-12 h-12 bg-green-100 text-secondary rounded-full flex items-center justify-center mb-4">
            <Briefcase size={24} />
          </div>
          <h3 className="text-xl font-bold text-textPrimary mb-2">I'm an Alumni</h3>
          <p className="text-textSecondary text-sm">I want to mentor & contribute</p>
        </div>
      </div>
      <button 
        disabled={!role}
        onClick={() => setStep(2)}
        className="w-full py-3 bg-textPrimary text-white rounded-btn font-medium disabled:opacity-50 transition-all hover:bg-gray-800"
      >
        Continue
      </button>
    </div>
  );

  const renderStep2 = () => {
    const strength = calculateStrength(formData.password);
    return (
      <div className="animate-in fade-in slide-in-from-right-4 duration-300">
        <div className="flex items-center mb-6">
          <button onClick={() => setStep(1)} className="p-2 -ml-2 text-textSecondary hover:text-textPrimary rounded-full hover:bg-gray-100 transition-colors">
            <ChevronLeft size={24} />
          </button>
          <div className="flex-1 text-center">
            <span className="text-sm font-semibold text-textSecondary">Step 2 of 3</span>
            <div className="h-1.5 w-full bg-gray-200 rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-primary transition-all duration-300" style={{ width: '66%' }}></div>
            </div>
          </div>
          <div className="w-10"></div> {/* spacer */}
        </div>

        <div className="flex flex-col items-center mb-6">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center border-2 border-dashed border-gray-300 cursor-pointer overflow-hidden group relative">
            {formData.profilePic ? (
               <img src={formData.profilePic} alt="Profile" className="w-full h-full object-cover" />
            ) : (
               <Upload className="text-gray-400 group-hover:text-primary transition-colors" size={24} />
            )}
            <input type="text" placeholder="URL for now" name="profilePic" value={formData.profilePic} onChange={handleChange} className="absolute inset-0 opacity-0 cursor-pointer" />
          </div>
          <span className="text-xs text-textSecondary mt-2">Add Photo (Optional)</span>
        </div>

        <div className="space-y-4">
          <input type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-btn outline-none focus:border-primary focus:bg-white" required />
          <input type="email" name="email" placeholder="Email Address" value={formData.email} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-btn outline-none focus:border-primary focus:bg-white" required />
          
          <div>
            <input type="password" name="password" placeholder="Password" value={formData.password} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-btn outline-none focus:border-primary focus:bg-white" required />
            <div className="flex gap-1 mt-2">
              <div className={`h-1 flex-1 rounded-full ${strength > 0 ? (strength > 25 ? (strength > 75 ? 'bg-secondary' : 'bg-yellow-400') : 'bg-error') : 'bg-gray-200'}`}></div>
              <div className={`h-1 flex-1 rounded-full ${strength > 25 ? (strength > 75 ? 'bg-secondary' : 'bg-yellow-400') : 'bg-gray-200'}`}></div>
              <div className={`h-1 flex-1 rounded-full ${strength > 50 ? (strength > 75 ? 'bg-secondary' : 'bg-yellow-400') : 'bg-gray-200'}`}></div>
              <div className={`h-1 flex-1 rounded-full ${strength > 75 ? 'bg-secondary' : 'bg-gray-200'}`}></div>
            </div>
          </div>
          
          <input type="password" name="confirmPassword" placeholder="Confirm Password" value={formData.confirmPassword} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-btn outline-none focus:border-primary focus:bg-white" required />
        </div>

        <button onClick={handleNextToStep3} className={`w-full py-3 mt-8 rounded-btn text-white font-medium transition-all ${role === 'alumni' ? 'bg-secondary hover:bg-green-600' : 'bg-primary hover:bg-blue-700'}`}>
          Next
        </button>
      </div>
    );
  };

  const renderStep3 = () => {
    const isStudent = role === 'student';
    return (
      <form onSubmit={handleSubmit} className="animate-in fade-in slide-in-from-right-4 duration-300">
        <div className="flex items-center mb-6">
          <button type="button" onClick={() => setStep(2)} className="p-2 -ml-2 text-textSecondary hover:text-textPrimary rounded-full hover:bg-gray-100 transition-colors">
            <ChevronLeft size={24} />
          </button>
          <div className="flex-1 text-center">
            <span className="text-sm font-semibold text-textSecondary">Step 3 of 3</span>
            <div className="h-1.5 w-full bg-gray-200 rounded-full mt-2 overflow-hidden">
              <div className={`h-full transition-all duration-300 ${isStudent ? 'bg-primary' : 'bg-secondary'}`} style={{ width: '100%' }}></div>
            </div>
          </div>
          <div className="w-10"></div>
        </div>

        <h3 className="font-bold text-xl mb-4 text-textPrimary">{isStudent ? 'Student Details' : 'Alumni Details'}</h3>

        <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar">
          <input type="text" name="college" placeholder="College/University" value={formData.college} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-btn outline-none focus:border-primary" required />
          
          <div className="grid grid-cols-2 gap-4">
            <select name="course" value={formData.course} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-btn outline-none focus:border-primary" required>
              <option value="">Course</option>
              <option value="B.Tech">B.Tech</option>
              <option value="BCA">BCA</option>
              <option value="MCA">MCA</option>
              <option value="MBA">MBA</option>
              <option value="B.Sc">B.Sc</option>
              <option value="M.Tech">M.Tech</option>
              <option value="Other">Other</option>
            </select>
            <input type="text" name="branch" placeholder="Branch" value={formData.branch} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-btn outline-none focus:border-primary" required />
          </div>

          {isStudent ? (
            <div className="grid grid-cols-2 gap-4">
              <select name="currentYear" value={formData.currentYear} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-btn outline-none focus:border-primary" required>
                <option value="">Current Year</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
              </select>
              <select name="batchYear" value={formData.batchYear} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-btn outline-none focus:border-primary" required>
                <option value="">Batch Year</option>
                <option value="2021-25">2021-25</option>
                <option value="2022-26">2022-26</option>
                <option value="2023-27">2023-27</option>
                <option value="2024-28">2024-28</option>
              </select>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <select name="graduationYear" value={formData.graduationYear} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-btn outline-none focus:border-primary" required>
                  <option value="">Graduation Year</option>
                  {[...Array(10)].map((_, i) => <option key={i} value={2015 + i}>{2015 + i}</option>)}
                </select>
                <input type="text" name="batch" placeholder="Batch (e.g. 2018-2022)" value={formData.batch} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-btn outline-none focus:border-primary" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <input type="text" name="company" placeholder="Company" value={formData.company} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-btn outline-none focus:border-primary" required />
                <input type="text" name="jobTitle" placeholder="Job Title" value={formData.jobTitle} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-btn outline-none focus:border-primary" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <select name="domain" value={formData.domain} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-btn outline-none focus:border-primary">
                  <option value="">Domain</option>
                  <option value="Software">Software</option>
                  <option value="Finance">Finance</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Education">Education</option>
                  <option value="Other">Other</option>
                </select>
                <select name="experience" value={formData.experience} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-btn outline-none focus:border-primary">
                  <option value="">Experience</option>
                  <option value="0-1 years">0-1 years</option>
                  <option value="1-3 years">1-3 years</option>
                  <option value="3-5 years">3-5 years</option>
                  <option value="5-10 years">5-10 years</option>
                  <option value="10+ years">10+ years</option>
                </select>
              </div>
              <input type="text" name="linkedIn" placeholder="LinkedIn URL (Optional)" value={formData.linkedIn} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-btn outline-none focus:border-primary" />
            </>
          )}

          <div>
            <div className="flex flex-wrap gap-2 mb-2">
              {formData.skills.map((skill, idx) => (
                <span key={idx} className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${isStudent ? 'bg-blue-100 text-primary' : 'bg-green-100 text-secondary'}`}>
                  {skill}
                  <button type="button" onClick={() => removeSkill(skill)}><X size={12} /></button>
                </span>
              ))}
            </div>
            <input type="text" placeholder="Skills (Type & Enter)" value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyDown={addSkill} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-btn outline-none focus:border-primary" />
          </div>

          <div className="relative">
            <textarea name="bio" placeholder="Short Bio" value={formData.bio} onChange={handleChange} maxLength="200" rows="3" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-btn outline-none focus:border-primary resize-none"></textarea>
            <span className="absolute bottom-3 right-3 text-xs text-gray-400">{formData.bio.length}/200</span>
          </div>
        </div>

        <button type="submit" disabled={loading} className={`w-full py-3 mt-6 rounded-btn text-white font-medium transition-all flex items-center justify-center ${isStudent ? 'bg-primary hover:bg-blue-700' : 'bg-secondary hover:bg-green-600'} disabled:opacity-70`}>
          {loading ? <Loader2 className="animate-spin" size={20} /> : 'Create Account'}
        </button>
      </form>
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center p-4">
      <div className="bg-white w-full max-w-[500px] rounded-[16px] shadow-sm p-8 border border-borderColor overflow-hidden relative">
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
      </div>
    </div>
  );
};

export default Register;
