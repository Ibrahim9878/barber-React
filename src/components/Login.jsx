import { useState } from 'react';
import { Lock, User, Shield, Scissors, Users } from 'lucide-react';

const ROLES = {
  ADMIN: 'admin',
  BARBER: 'barber',
  CUSTOMER: 'customer'
};

// Mock users database
const users = {
  admin: { password: 'admin123', role: ROLES.ADMIN },
  barber: { password: 'barber123', role: ROLES.BARBER },
  customer: { password: 'customer123', role: ROLES.CUSTOMER }
};

export function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [selectedRole, setSelectedRole] = useState(ROLES.CUSTOMER);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // Check if user exists
    if (users[username] && users[username].password === password) {
      const userRole = users[username].role;
      onLogin({ username, role: userRole });
    } else {
      setError('Invalid username or password');
    }
  };

  const handleRoleLogin = (role) => {
    setSelectedRole(role);
    // Auto-fill credentials for demo
    if (role === ROLES.ADMIN) {
      setUsername('admin');
      setPassword('admin123');
    } else if (role === ROLES.BARBER) {
      setUsername('barber');
      setPassword('barber123');
    } else {
      setUsername('customer');
      setPassword('customer123');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-100 to-amber-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full border border-amber-200">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-amber-950 mb-2">Dallas Barber Shop</h1>
          <p className="text-amber-700">Login to your account</p>
        </div>

        {/* Role Selection */}
        <div className="mb-6">
          <p className="text-sm text-amber-700 mb-3">Login as:</p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleRoleLogin(ROLES.CUSTOMER)}
              className={`p-3 rounded-md border-2 transition-colors ${
                selectedRole === ROLES.CUSTOMER
                  ? 'border-amber-700 bg-amber-50 text-amber-950'
                  : 'border-amber-200 text-amber-700 hover:bg-amber-50'
              }`}
            >
              <Users className="w-5 h-5 mx-auto mb-1" />
              <span className="text-xs font-medium">Customer</span>
            </button>
            <button
              type="button"
              onClick={() => handleRoleLogin(ROLES.BARBER)}
              className={`p-3 rounded-md border-2 transition-colors ${
                selectedRole === ROLES.BARBER
                  ? 'border-amber-700 bg-amber-50 text-amber-950'
                  : 'border-amber-200 text-amber-700 hover:bg-amber-50'
              }`}
            >
              <Scissors className="w-5 h-5 mx-auto mb-1" />
              <span className="text-xs font-medium">Barber</span>
            </button>
            <button
              type="button"
              onClick={() => handleRoleLogin(ROLES.ADMIN)}
              className={`p-3 rounded-md border-2 transition-colors ${
                selectedRole === ROLES.ADMIN
                  ? 'border-amber-700 bg-amber-50 text-amber-950'
                  : 'border-amber-200 text-amber-700 hover:bg-amber-50'
              }`}
            >
              <Shield className="w-5 h-5 mx-auto mb-1" />
              <span className="text-xs font-medium">Admin</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="username" className="block text-amber-900 font-medium">
              Username
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-amber-600" />
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full pl-10 pr-4 py-2 border border-amber-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="block text-amber-900 font-medium">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-amber-600" />
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-10 pr-4 py-2 border border-amber-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                required
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-md transition-colors font-medium"
          >
            Login
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-amber-600 space-y-1">
          <p className="font-semibold">Demo Credentials:</p>
          <p>Customer: <strong>customer</strong> / <strong>customer123</strong></p>
          <p>Barber: <strong>barber</strong> / <strong>barber123</strong></p>
          <p>Admin: <strong>admin</strong> / <strong>admin123</strong></p>
        </div>
      </div>
    </div>
  );
}

