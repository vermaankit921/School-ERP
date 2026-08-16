import { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [resetUrl, setResetUrl] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post('/auth/forgot-password', { email });
      setSent(true);
      if (res.data.resetUrl) {
        setResetUrl(res.data.resetUrl);
      }
      toast.success(res.data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-md p-8">
        <div className="text-center mb-6">
          <span className="text-5xl">🔐</span>
          <h1 className="text-2xl font-bold mt-3 dark:text-white">Forgot Password?</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">
            Enter your email and we'll send you a reset link
          </p>
        </div>

        {sent ? (
          <div className="text-center">
            <div className="text-5xl mb-3">📧</div>
            <h3 className="font-bold text-lg dark:text-white">Check your email!</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              If your email is registered, you'll receive a password reset link.
            </p>
            {resetUrl && (
              <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
                <p className="text-xs text-gray-600 mb-2">Dev mode - Use this link:</p>
                <a href={resetUrl} className="text-blue-600 text-xs break-all">{resetUrl}</a>
              </div>
            )}
            <Link to="/login" className="inline-block mt-6 text-blue-600 hover:underline">
              ← Back to Login
            </Link>
          </div>
        ) : (
          <>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Email</label>
                <input type="email" value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field" placeholder="Enter your email" required />
              </div>
              <button type="submit" disabled={loading} className="w-full btn-primary py-3 disabled:opacity-50">
                {loading ? '⏳ Sending...' : '📧 Send Reset Link'}
              </button>
            </form>
            <div className="text-center mt-4">
              <Link to="/login" className="text-blue-600 hover:underline text-sm">← Back to Login</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;