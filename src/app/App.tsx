import { useState, useEffect } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { ProfilePictureUpload } from './components/ProfilePictureUpload';
import { DiscoverScreen } from './components/DiscoverScreen';
import { MatchesScreen } from './components/MatchesScreen';
import { MessagesScreen } from './components/MessagesScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { BottomNavigation } from './components/BottomNavigation';
import { ApiDebug } from './components/ApiDebug';
import { api } from './lib/api';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [needsProfilePicture, setNeedsProfilePicture] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'discover' | 'matches' | 'messages' | 'profile'>('discover');
  const [matchesRefresh, setMatchesRefresh] = useState(0);

  useEffect(() => {
    // Check if user has existing session
    const token = api.getAccessToken();
    console.log('=== APP INITIALIZATION ===');
    console.log('Initial token check:', token ? `Token exists (${token.substring(0, 20)}...)` : 'No token found');
    
    if (token) {
      // Verify token is still valid and check if profile is complete
      console.log('Verifying token validity...');
      api.getProfile()
        .then((response) => {
          console.log('✅ Token is valid - Profile loaded successfully:', response.profile.name);
          console.log('Profile status:', {
            profileComplete: response.profile.profileComplete,
            hasImageUrl: !!response.profile.imageUrl,
            buddyPoints: response.profile.buddyPoints
          });
          setIsAuthenticated(true);
          // Check if user needs to upload profile picture
          if (!response.profile.profileComplete || !response.profile.imageUrl) {
            console.log('User needs to complete profile (upload picture)');
            setNeedsProfilePicture(true);
          }
        })
        .catch((error) => {
          // Token expired or invalid
          console.error('❌ Token validation failed:', error.message);
          console.log('Clearing invalid token and redirecting to auth...');
          api.signout();
          setIsAuthenticated(false);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      console.log('No existing token - showing auth screen');
      setLoading(false);
    }
  }, []);

  const handleAuthSuccess = async () => {
    setIsAuthenticated(true);
    setLoading(true);
    // Check if new user needs to upload profile picture
    try {
      const response = await api.getProfile();
      console.log('Profile check after auth:', response.profile);
      console.log('Profile complete status:', response.profile.profileComplete);
      console.log('Has image URL:', response.profile.imageUrl);
      
      if (!response.profile.profileComplete || !response.profile.imageUrl) {
        console.log('User needs profile picture, showing upload screen');
        setNeedsProfilePicture(true);
      } else {
        console.log('Profile is complete, skipping upload screen');
        setNeedsProfilePicture(false);
      }
    } catch (error) {
      console.error('Failed to check profile status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProfilePictureComplete = () => {
    console.log('Profile picture upload completed');
    setNeedsProfilePicture(false);
  };

  const handleProfilePictureSkip = () => {
    console.log('Profile picture upload skipped');
    setNeedsProfilePicture(false);
  };

  const handleSignOut = () => {
    setIsAuthenticated(false);
    setNeedsProfilePicture(false);
    setActiveTab('discover');
  };

  const handleMatchesUpdate = () => {
    setMatchesRefresh(prev => prev + 1);
  };

  if (loading) {
    return (
      <div className="h-screen bg-gradient-to-br from-orange-500 to-pink-600 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <AuthScreen onAuthSuccess={handleAuthSuccess} />
        <ApiDebug />
      </>
    );
  }

  if (needsProfilePicture) {
    return (
      <ProfilePictureUpload
        onComplete={handleProfilePictureComplete}
        onSkip={handleProfilePictureSkip}
      />
    );
  }

  const renderScreen = () => {
    switch (activeTab) {
      case 'discover':
        return <DiscoverScreen onMatchesUpdate={handleMatchesUpdate} />;
      case 'matches':
        return <MatchesScreen refreshTrigger={matchesRefresh} />;
      case 'messages':
        return <MessagesScreen />;
      case 'profile':
        return <SettingsScreen onSignOut={handleSignOut} />;
      default:
        return null;
    }
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Main Content - Mobile First */}
      <div className="flex-1 overflow-hidden max-w-md mx-auto w-full bg-white shadow-xl">
        {renderScreen()}
      </div>

      {/* Bottom Navigation */}
      <div className="max-w-md mx-auto w-full">
        <BottomNavigation activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
    </div>
  );
}