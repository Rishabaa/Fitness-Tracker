import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('alex@example.com');
  const [password, setPassword] = useState('password');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login({ email, password });
      // Check if user has selected a fitness goal
      const goalData = localStorage.getItem('ft_fitness_goal');
      if (!goalData) {
        navigate('/purpose-selection');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError('Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="glass-card p-6 w-full max-w-md">
        <h2 className="text-2xl font-bold gradient-text mb-2">Welcome back</h2>
        <p className="text-black dark:text-white/80 mb-6">Login to your fitness dashboard</p>
        {error && <div className="text-red-300 mb-3">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-black dark:text-white/90 mb-1">Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="w-full rounded-xl bg-white dark:bg-white/10 border border-gray-300 dark:border-white/20 px-4 py-3 text-black dark:text-white" required />
          </div>
          <div>
            <label className="block text-black dark:text-white/90 mb-1">Password</label>
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className="w-full rounded-xl bg-white dark:bg-white/10 border border-gray-300 dark:border-white/20 px-4 py-3 text-black dark:text-white" required />
          </div>
          <button disabled={loading} className="btn-primary w-full">{loading ? 'Logging in...' : 'Login'}</button>
        </form>
        <div className="text-black dark:text-white/80 text-sm mt-4">
          New here? <Link to="/signup" className="text-blue-600 dark:text-blue-300">Create an account</Link>
        </div>
      </div>
    </div>
  );
}

export default Login;


