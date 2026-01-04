import { MapPin, Dumbbell, Settings, LogOut, Camera, Upload, Edit } from 'lucide-react';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { useState, useEffect, useRef } from 'react';
import { api } from '../lib/api';
import { BuddyPointsInfo } from './BuddyPointsInfo';
import { EditProfileScreen } from './EditProfileScreen';

interface SettingsScreenProps {
  onSignOut: () => void;
}

export function SettingsScreen({ onSignOut }: SettingsScreenProps) {
  const [distance, setDistance] = useState([10]);
  const sports = [
    'Tennis', 'Running', 'Basketball', 'Cycling', 'Gym', 'Yoga',
    'Swimming', 'Football', 'Padel', 'Boxing', 'Hiking', 'Climbing'
  ];
  const [selectedSports, setSelectedSports] = useState<string[]>(['Tennis', 'Running']);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showBuddyPointsInfo, setShowBuddyPointsInfo] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showEditProfile, setShowEditProfile] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      console.log('SettingsScreen - Loading profile...');
      const response = await api.getProfile();
      console.log('SettingsScreen - Profile loaded:', response);
      if (response.profile) {
        console.log('SettingsScreen - Profile data:', {
          hasImageUrl: !!response.profile.imageUrl,
          imageUrl: response.profile.imageUrl,
          profileComplete: response.profile.profileComplete,
          buddyPoints: response.profile.buddyPoints
        });
        setProfile(response.profile);
        setSelectedSports(response.profile.sports || []);
      }
    } catch (error) {
      console.error('SettingsScreen - Failed to load profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    console.log('File selected:', file.name, file.size, file.type);

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image must be less than 5MB');
      return;
    }

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select an image file');
      return;
    }

    try {
      setUploading(true);
      setUploadError('');
      console.log('Starting upload...');
      
      const response = await api.uploadProfilePicture(file);
      console.log('Upload completed successfully:', response);
      
      // Update local profile state with new image
      if (response.profile) {
        setProfile(response.profile);
      }
      
      alert('Profile picture updated successfully! You earned 50 Buddy Points! 🎉');
    } catch (err: any) {
      console.error('Upload failed:', err);
      setUploadError(err.message || 'Failed to upload image. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const toggleSport = async (sport: string) => {
    const newSports = selectedSports.includes(sport)
      ? selectedSports.filter(s => s !== sport)
      : [...selectedSports, sport];
    
    setSelectedSports(newSports);
    
    try {
      await api.updateProfile({ sports: newSports });
    } catch (error) {
      console.error('Failed to update sports:', error);
    }
  };

  const handleSignOut = () => {
    api.signout();
    onSignOut();
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-gray-600">Loading settings...</p>
      </div>
    );
  }

  // Show Edit Profile Screen as full overlay
  if (showEditProfile) {
    return (
      <EditProfileScreen
        onBack={() => {
          setShowEditProfile(false);
          loadProfile(); // Reload profile after editing
        }}
        onSave={() => {
          loadProfile(); // Reload profile after saving
        }}
      />
    );
  }

  return (
    <>
      <div className="h-full overflow-y-auto pb-20">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-4 z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Settings className="w-6 h-6 text-orange-600" />
              <h1 className="text-2xl font-bold">Settings</h1>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowEditProfile(true)}
                className="text-orange-600 hover:text-orange-700 hover:bg-orange-50"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-8">
          {/* Debug Info - Remove in production */}
          {profile && (
            <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-3 text-xs">
              <div className="font-bold text-blue-900 mb-2">🔧 Debug Info:</div>
              <div className="space-y-1 text-blue-800">
                <div>Profile Complete: <span className="font-semibold">{profile.profileComplete ? '✅ Yes' : '❌ No'}</span></div>
                <div>Has Image URL: <span className="font-semibold">{profile.imageUrl ? '✅ Yes' : '❌ No'}</span></div>
                <div>Image URL: <span className="font-mono text-xs">{profile.imageUrl || 'null'}</span></div>
                <div>Buddy Points: <span className="font-semibold">{profile.buddyPoints}</span></div>
              </div>
            </div>
          )}

          {/* Profile Info with Picture */}
          {profile && (
            <div>
              <h2 className="font-bold mb-4">Profile</h2>
              <div className="bg-gradient-to-br from-orange-50 to-pink-50 rounded-2xl p-4">
                <div className="flex items-start gap-4 mb-4">
                  {/* Profile Picture */}
                  <div className="relative flex-shrink-0">
                    {profile.imageUrl ? (
                      <img
                        src={profile.imageUrl}
                        alt={profile.name}
                        className="w-20 h-20 rounded-full object-cover border-3 border-white shadow-lg"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center text-white text-2xl font-bold">
                        {profile.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                    {/* Camera button - ALWAYS visible */}
                    <button
                      onClick={triggerFileInput}
                      disabled={uploading}
                      title={profile.imageUrl ? 'Change profile picture' : 'Add profile picture'}
                      className="absolute -bottom-1 -right-1 w-8 h-8 bg-orange-600 hover:bg-orange-700 rounded-full flex items-center justify-center text-white shadow-lg transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {uploading ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Camera className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* Profile Info */}
                  <div className="flex-1">
                    <h3 className="font-bold mb-1">{profile.name}</h3>
                    <p className="text-sm text-gray-600 mb-1">{profile.email}</p>
                    {profile.bio && (
                      <p className="text-xs text-gray-700 mb-1 italic line-clamp-2">"{profile.bio}"</p>
                    )}
                    <p className="text-xs text-gray-500">Member since {new Date(profile.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>

                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />

                {/* Upload Button if no picture */}
                {!profile.imageUrl && (
                  <Button
                    onClick={triggerFileInput}
                    disabled={uploading}
                    className="w-full bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {uploading ? 'Uploading...' : 'Upload Profile Picture (+50 pts)'}
                  </Button>
                )}

                {uploadError && (
                  <div className="mt-3 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-xs">
                    {uploadError}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Location Settings */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-orange-600" />
              <h2 className="font-bold">Location & Distance</h2>
            </div>
            
            <div className="bg-gradient-to-br from-orange-50 to-pink-50 rounded-2xl p-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-700">Current Location</span>
                <span className="text-sm font-semibold text-orange-600">{profile?.location || 'Mühlheim am Main'}</span>
              </div>
              <p className="text-xs text-gray-600">
                Location-based matching helps you find nearby sports buddies
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium">Maximum Distance</label>
                <span className="text-sm font-semibold text-orange-600">{distance[0]} km</span>
              </div>
              <Slider
                value={distance}
                onValueChange={setDistance}
                min={1}
                max={50}
                step={1}
                className="w-full"
              />
              <p className="text-xs text-gray-500">
                Show buddies within {distance[0]} km of your location
              </p>
            </div>
          </div>

          {/* Sports Preferences */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Dumbbell className="w-5 h-5 text-orange-600" />
              <h2 className="font-bold">Sports Interests</h2>
            </div>
            
            <p className="text-sm text-gray-600 mb-4">
              Select the sports you're interested in
            </p>

            <div className="flex flex-wrap gap-2">
              {sports.map((sport) => (
                <button
                  key={sport}
                  onClick={() => toggleSport(sport)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    selectedSports.includes(sport)
                      ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {sport}
                </button>
              ))}
            </div>
          </div>

          {/* Premium Section */}
          <div className="bg-gradient-to-br from-purple-600 via-pink-600 to-orange-600 rounded-2xl p-6 text-white">
            <h3 className="text-xl font-bold mb-2">Upgrade to Premium</h3>
            <ul className="space-y-2 mb-4 text-sm">
              <li>✓ Unlimited swipes</li>
              <li>✓ See who liked you</li>
              <li> Unlimited chats</li>
              <li>✓ Profile boost</li>
              <li>✓ Ghost mode</li>
            </ul>
            <Button className="w-full bg-white text-pink-600 hover:bg-gray-100 font-semibold">
              Get Premium - €4.99/month
            </Button>
          </div>

          {/* Buddy Points */}
          <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-2xl p-4 border-2 border-amber-200">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="font-bold text-amber-900">Buddy Points</h3>
                <p className="text-xs text-amber-700">Earn points by being active and reliable</p>
              </div>
              <div className="text-2xl font-bold text-amber-600">{profile?.buddyPoints || 0}</div>
            </div>
            <Button 
              variant="outline" 
              className="w-full border-amber-300 text-amber-700 hover:bg-amber-100"
              onClick={() => setShowBuddyPointsInfo(true)}
            >
              View Rewards & How to Earn
            </Button>
          </div>
        </div>
      </div>

      {/* Buddy Points Info Modal */}
      {showBuddyPointsInfo && (
        <BuddyPointsInfo
          currentPoints={profile?.buddyPoints || 0}
          onClose={() => setShowBuddyPointsInfo(false)}
        />
      )}
    </>
  );
}