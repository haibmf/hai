import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Flame, MapPin } from 'lucide-react';
import { api } from '../lib/api';

interface AuthScreenProps {
  onAuthSuccess: () => void;
}

export function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [location, setLocation] = useState('Mühlheim am Main');
  const [selectedSports, setSelectedSports] = useState<string[]>(['Running']);

  const sports = ['Tennis', 'Running', 'Basketball', 'Cycling', 'Gym', 'Yoga', 'Swimming', 'Football'];

  const toggleSport = (sport: string) => {
    setSelectedSports(prev =>
      prev.includes(sport)
        ? prev.filter(s => s !== sport)
        : [...prev, sport]
    );
  };

  const handleDemoLogin = async () => {
    setEmail('demo@sportsbuddy.com');
    setPassword('demo123456');
    setLoading(true);
    setError('');

    console.log('=== DEMO LOGIN STARTED ===');

    try {
      // Try to sign in with demo account
      try {
        console.log('Attempting to sign in with existing demo account...');
        const signInResult = await api.signin('demo@sportsbuddy.com', 'demo123456');
        console.log('✅ Demo login successful:', signInResult);
        console.log('Access token received:', signInResult.accessToken ? 'Yes' : 'No');
        onAuthSuccess();
        return;
      } catch (signInError) {
        // If demo account doesn't exist, create it
        console.log('Demo account not found, creating new demo account...');
        console.log('Sign in error was:', signInError);
        
        await api.signup({
          email: 'demo@sportsbuddy.com',
          password: 'demo123456',
          name: 'Demo User',
          location: 'Mühlheim am Main',
          sports: ['Tennis', 'Running', 'Basketball'],
          skillLevel: 'Intermediate',
        });
        
        console.log('Demo account created successfully, now signing in...');
        // Now sign in
        const signInResult = await api.signin('demo@sportsbuddy.com', 'demo123456');
        console.log('✅ Demo login successful after signup:', signInResult);
        console.log('Access token received:', signInResult.accessToken ? 'Yes' : 'No');
        onAuthSuccess();
      }
    } catch (err: any) {
      console.error('❌ Demo login failed:', err);
      setError(err.message || 'Demo login failed. Please try manual signup.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignup) {
        if (selectedSports.length === 0) {
          setError('Please select at least one sport');
          setLoading(false);
          return;
        }
        
        await api.signup({
          email,
          password,
          name,
          location,
          sports: selectedSports,
          skillLevel: 'Intermediate',
        });
        
        // Auto-signin after signup
        await api.signin(email, password);
      } else {
        await api.signin(email, password);
      }
      
      onAuthSuccess();
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-gradient-to-br from-orange-500 via-pink-500 to-purple-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <Flame className="w-10 h-10 text-orange-600" />
          <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-transparent">
            SportsBuddy
          </h1>
        </div>

        <p className="text-center text-gray-600 mb-8">
          {isSignup ? 'Create your account to find sports partners' : 'Welcome back! Sign in to continue'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignup && (
            <div>
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {isSignup && (
            <>
              <div>
                <Label htmlFor="location">Location</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="location"
                    type="text"
                    placeholder="Your city"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div>
                <Label>Sports Interests</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {sports.map((sport) => (
                    <button
                      key={sport}
                      type="button"
                      onClick={() => toggleSport(sport)}
                      className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                        selectedSports.includes(sport)
                          ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {sport}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700 h-12 text-lg"
            disabled={loading}
          >
            {loading ? 'Loading...' : isSignup ? 'Create Account' : 'Sign In'}
          </Button>
        </form>

        {!isSignup && (
          <div className="mt-4">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or</span>
              </div>
            </div>

            <Button
              type="button"
              onClick={handleDemoLogin}
              disabled={loading}
              variant="outline"
              className="w-full mt-4 border-2 border-orange-300 text-orange-600 hover:bg-orange-50 h-12"
            >
              🚀 Try Demo Account
            </Button>
          </div>
        )}

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setIsSignup(!isSignup);
              setError('');
            }}
            className="text-gray-600 hover:text-gray-900"
          >
            {isSignup ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
          </button>
        </div>
      </div>
    </div>
  );
}