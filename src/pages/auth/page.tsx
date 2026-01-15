import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export default function Auth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showLoginForm, setShowLoginForm] = useState(false);
  
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await signIn(email, password);
      if (error) throw error;
      navigate('/dashboard');
    } catch (error: any) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (showLoginForm) {
    return (
      <div className="min-h-screen bg-blue-600 flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="appearance-none relative block w-full px-4 py-3 border border-white/30 placeholder-white/70 text-white bg-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent text-base"
                  placeholder="Email"
                />
              </div>
              
              <div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none relative block w-full px-4 py-3 border border-white/30 placeholder-white/70 text-white bg-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent text-base"
                  placeholder="Hasło"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowLoginForm(false)}
                className="flex-1 py-3 px-6 border-2 border-white text-white rounded-lg hover:bg-white/10 font-medium whitespace-nowrap cursor-pointer transition-colors"
              >
                Wróć
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 px-6 bg-white text-blue-600 rounded-lg hover:bg-white/90 font-medium whitespace-nowrap cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Logowanie...' : 'Zaloguj'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-blue-600 flex flex-col items-center justify-center py-12 px-4">
      <div className="mb-12 group">
        <div className="h-24 w-24 flex items-center justify-center rounded-full border-4 border-white hover:scale-110 transition-transform duration-300 cursor-pointer">
          <i className="ri-gas-station-fill text-5xl text-white"></i>
        </div>
      </div>
      
      <button
        onClick={() => setShowLoginForm(true)}
        className="bg-white text-blue-600 px-16 py-5 rounded-xl hover:bg-white/90 text-xl font-semibold whitespace-nowrap cursor-pointer transition-all hover:scale-105 shadow-lg"
      >
        Zaloguj się
      </button>
    </div>
  );
}
