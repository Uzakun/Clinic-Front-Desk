import { AlertCircle, UserCheck } from 'lucide-react';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';

export default function Login() {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push('/');
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login(credentials);
      router.push('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const setupDefaultUser = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:3000/api/auth/setup', {
        method: 'POST',
      });
      if (response.ok) {
        alert('Default admin created! Username: admin, Password: admin123');
      }
    } catch (err) {
      console.error('Setup failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const seedDoctors = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:3000/api/doctors/seed', {
        method: 'POST',
      });
      if (response.ok) {
        alert('Sample doctors added successfully!');
      }
    } catch (err) {
      console.error('Seed failed:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="max-w-md w-full bg-gray-800 rounded-lg shadow-lg p-6">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserCheck className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Clinic Front Desk</h1>
          <p className="text-gray-400">Staff Login</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-900 border border-red-700 rounded flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-red-400" />
            <span className="text-red-400 text-sm">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Username
            </label>
            <input
              type="text"
              value={credentials.username}
              onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Password
            </label>
            <input
              type="password"
              value={credentials.password}
              onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white py-2 px-4 rounded transition-colors"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center space-y-2">
          <p className="text-gray-400 text-sm">System Setup</p>
          <div className="space-y-2">
            <button
              onClick={setupDefaultUser}
              disabled={loading}
              className="w-full text-blue-400 hover:text-blue-300 text-sm underline"
            >
              Create Admin User (admin/admin123)
            </button>
            <button
              onClick={seedDoctors}
              disabled={loading}
              className="w-full text-green-400 hover:text-green-300 text-sm underline"
            >
              Add Sample Doctors
            </button>
          </div>
          
          <div className="mt-4 p-3 bg-yellow-900 border border-yellow-700 rounded">
            <p className="text-yellow-300 text-xs">
              🔒 Secure System: Only authorized staff can access patient data. 
              Contact your administrator to get an account.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}