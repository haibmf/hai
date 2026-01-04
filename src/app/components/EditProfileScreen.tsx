import { useState, useEffect, useRef } from 'react';
import { Camera, Upload, User, MapPin, Calendar, Ruler, Hash, ChevronLeft, Save } from 'lucide-react';
import { Button } from './ui/button';
import { api } from '../lib/api';

interface EditProfileScreenProps {
  onBack: () => void;
  onSave?: () => void;
}

export function EditProfileScreen({ onBack, onSave }: EditProfileScreenProps) {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form fields
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [favoriteNumber, setFavoriteNumber] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      console.log('EditProfileScreen - Loading profile...');
      const response = await api.getProfile();
      console.log('EditProfileScreen - Profile loaded:', response);
      if (response.profile) {
        setProfile(response.profile);
        setName(response.profile.name || '');
        setBio(response.profile.bio || '');
        setLocation(response.profile.location || '');
        setAge(response.profile.age?.toString() || '');
        setHeight(response.profile.height?.toString() || '');
        setFavoriteNumber(response.profile.favoriteNumber?.toString() || '');
      }
    } catch (error) {
      console.error('EditProfileScreen - Failed to load profile:', error);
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

  const handleSave = async () => {
    try {
      setSaving(true);
      console.log('Saving profile changes...');
      
      const updateData: any = {
        name: name.trim(),
        bio: bio.trim(),
        location: location.trim(),
      };

      // Add optional fields if they have values
      if (age) updateData.age = parseInt(age);
      if (height) updateData.height = parseInt(height);
      if (favoriteNumber) updateData.favoriteNumber = parseInt(favoriteNumber);

      await api.updateProfile(updateData);
      console.log('Profile saved successfully');
      alert('Profile updated successfully! ✅');
      
      if (onSave) onSave();
      onBack();
    } catch (error) {
      console.error('Failed to save profile:', error);
      alert('Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-white">
        <p className="text-gray-600">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto pb-20 bg-white">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 p-4 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ChevronLeft className="w-6 h-6 text-gray-700" />
            </button>
            <div className="flex items-center gap-2">
              <User className="w-6 h-6 text-orange-600" />
              <h1 className="text-2xl font-bold">Edit Profile</h1>
            </div>
          </div>
          <Button
            onClick={handleSave}
            disabled={saving || !name.trim()}
            className="bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700"
          >
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Profile Picture Section */}
        <div className="bg-gradient-to-br from-orange-50 to-pink-50 rounded-2xl p-6">
          <h2 className="font-bold mb-4">Profile Picture</h2>
          
          <div className="flex flex-col items-center gap-4">
            {/* Profile Picture */}
            <div className="relative">
              {profile?.imageUrl ? (
                <img
                  src={profile.imageUrl}
                  alt={profile.name}
                  className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-xl"
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center text-white text-4xl font-bold shadow-xl">
                  {name?.charAt(0).toUpperCase() || '?'}
                </div>
              )}
              {/* Camera button */}
              <button
                onClick={triggerFileInput}
                disabled={uploading}
                title={profile?.imageUrl ? 'Change profile picture' : 'Add profile picture'}
                className="absolute -bottom-2 -right-2 w-12 h-12 bg-orange-600 hover:bg-orange-700 rounded-full flex items-center justify-center text-white shadow-lg transition-colors disabled:opacity-50 cursor-pointer"
              >
                {uploading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Camera className="w-5 h-5" />
                )}
              </button>
            </div>

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />

            {/* Upload Button */}
            <Button
              onClick={triggerFileInput}
              disabled={uploading}
              variant="outline"
              className="w-full border-2 border-orange-300 text-orange-700 hover:bg-orange-100"
            >
              <Upload className="w-4 h-4 mr-2" />
              {uploading ? 'Uploading...' : profile?.imageUrl ? 'Change Picture' : 'Upload Picture (+50 pts)'}
            </Button>

            {uploadError && (
              <div className="w-full bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm">
                {uploadError}
              </div>
            )}
          </div>
        </div>

        {/* Basic Info */}
        <div className="space-y-4">
          <h2 className="font-bold">Basic Information</h2>
          
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Name *
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:outline-none transition-colors"
                required
              />
            </div>
          </div>

          {/* Bio */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bio
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell others about yourself, your sports interests, and what you're looking for in a sports buddy..."
              rows={4}
              maxLength={300}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:outline-none transition-colors resize-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              {bio.length}/300 characters
            </p>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Location
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Mühlheim am Main"
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:outline-none transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="space-y-4">
          <h2 className="font-bold">Additional Information (Optional)</h2>
          
          <div className="grid grid-cols-1 gap-4">
            {/* Age */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Age
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="e.g. 25"
                  min="18"
                  max="99"
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Height */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Height (cm)
              </label>
              <div className="relative">
                <Ruler className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  placeholder="e.g. 175"
                  min="100"
                  max="250"
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Favorite Number */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Favorite Number
              </label>
              <div className="relative">
                <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="number"
                  value={favoriteNumber}
                  onChange={(e) => setFavoriteNumber(e.target.value)}
                  placeholder="e.g. 7"
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:outline-none transition-colors"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
          <p className="text-sm text-blue-800">
            💡 <strong>Tip:</strong> A complete profile with a picture and bio gets more matches! Be authentic and share what makes you a great sports buddy.
          </p>
        </div>
      </div>
    </div>
  );
}
