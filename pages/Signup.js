import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCurrentUser } from '../services/auth';

function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('Alex Johnson');
  const [email, setEmail] = useState('alex@example.com');
  const [password, setPassword] = useState('password');
  const [error, setError] = useState('');
  const [height, setHeight] = useState(170);
  const [weight, setWeight] = useState(70);
  const [age, setAge] = useState(25);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await signup({ name, email, password, height: Number(height), weight: Number(weight), age: Number(age) });
      // Save initial BMI-related data to user store
      try {
        const userData = {
          name,
          height: Number(height),
          weight: Number(weight),
          age: Number(age),
        };
        localStorage.setItem('ft_user_data', JSON.stringify(userData));
      } catch {}
      navigate('/purpose-selection');
    } catch (err) {
      setError('Signup failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="glass-card p-6 w-full max-w-md">
        <h2 className="text-2xl font-bold gradient-text mb-2">Create account</h2>
        <p className="text-black dark:text-white/80 mb-6">Start tracking your fitness journey</p>
        {error && <div className="text-red-300 mb-3">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-black dark:text-white/90 mb-1">Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl bg-white dark:bg-white/10 border border-gray-300 dark:border-white/20 px-4 py-3 text-black dark:text-white" required />
          </div>
          <div>
            <label className="block text-black dark:text-white/90 mb-1">Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="w-full rounded-xl bg-white dark:bg-white/10 border border-gray-300 dark:border-white/20 px-4 py-3 text-black dark:text-white" required />
          </div>
          <div>
            <label className="block text-black dark:text-white/90 mb-1">Password</label>
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className="w-full rounded-xl bg-white dark:bg-white/10 border border-gray-300 dark:border-white/20 px-4 py-3 text-black dark:text-white" required />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-black dark:text-white/90 mb-1">Height (cm)</label>
              <input type="number" value={height} onChange={(e)=>setHeight(e.target.value)} className="w-full rounded-xl bg-white dark:bg-white/10 border border-gray-300 dark:border-white/20 px-4 py-3 text-black dark:text-white" required />
            </div>
            <div>
              <label className="block text-black dark:text-white/90 mb-1">Weight (kg)</label>
              <input type="number" value={weight} onChange={(e)=>setWeight(e.target.value)} className="w-full rounded-xl bg-white dark:bg-white/10 border border-gray-300 dark:border-white/20 px-4 py-3 text-black dark:text-white" required />
            </div>
            <div>
              <label className="block text-black dark:text-white/90 mb-1">Age</label>
              <input type="number" value={age} onChange={(e)=>setAge(e.target.value)} className="w-full rounded-xl bg-white dark:bg-white/10 border border-gray-300 dark:border-white/20 px-4 py-3 text-black dark:text-white" required />
            </div>
          </div>
          <button disabled={loading} className="btn-primary w-full">{loading ? 'Creating...' : 'Create account'}</button>
        </form>
        <div className="text-black dark:text-white/80 text-sm mt-4">
          Have an account? <Link to="/login" className="text-blue-600 dark:text-blue-300">Login</Link>
        </div>
      </div>
    </div>
  );
}

export default Signup;


