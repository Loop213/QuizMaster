import { Camera, PencilLine, Save } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';

function ProfilePage() {
  const { user, refreshProfile, updateProfile, loading } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    profileImage: '',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setPageLoading(true);
        const data = await refreshProfile();
        setFormData({
          name: data.name || '',
          email: data.email || '',
          profileImage: data.profileImage || '',
        });
      } catch (error) {
        toast.error(error.response?.data?.message || 'Unable to load profile');
      } finally {
        setPageLoading(false);
      }
    };

    loadProfile();
  }, [refreshProfile]);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((current) => ({
        ...current,
        profileImage: reader.result,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const data = await updateProfile(formData);
      setFormData({
        name: data.name,
        email: data.email,
        profileImage: data.profileImage || '',
      });
      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to update profile');
    }
  };

  if (pageLoading) {
    return <LoadingSpinner text="Loading profile..." />;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="glass-card p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="soft-label">User Profile</p>
            <h2 className="mt-3 text-4xl font-black tracking-tight text-slate-900 dark:text-white">Manage your account details</h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300">
              Update your name, email, and profile picture. Changes are saved securely to your account.
            </p>
          </div>
          <button type="button" onClick={() => setIsEditing((current) => !current)} className="btn-secondary">
            <PencilLine size={16} />
            {isEditing ? 'Cancel Edit' : 'Edit Profile'}
          </button>
        </div>
      </section>

      <form className="glass-card p-8" onSubmit={handleSubmit}>
        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          <div className="flex flex-col items-center gap-4">
            {formData.profileImage ? (
              <img
                src={formData.profileImage}
                alt={formData.name || user?.name}
                className="h-48 w-48 rounded-[2rem] object-cover shadow-xl shadow-slate-200/60"
              />
            ) : (
              <div className="flex h-48 w-48 items-center justify-center rounded-[2rem] bg-slate-100 text-5xl font-black text-slate-400 dark:bg-slate-800">
                {(formData.name || user?.name || 'U').charAt(0).toUpperCase()}
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-secondary"
              disabled={!isEditing}
            >
              <Camera size={16} />
              Change Picture
            </button>
          </div>

          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Name</label>
              <input
                className="input-field"
                value={formData.name}
                onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))}
                disabled={!isEditing}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Email</label>
              <input
                className="input-field"
                type="email"
                value={formData.email}
                onChange={(event) => setFormData((current) => ({ ...current, email: event.target.value }))}
                disabled={!isEditing}
              />
            </div>

            <div className="rounded-3xl bg-slate-100/70 p-5 text-sm text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
              Logged in as <span className="font-bold">{user?.role}</span>. Profile images are stored as a simple data URL for beginner-friendly setup.
            </div>

            <button type="submit" className="btn-primary" disabled={!isEditing || loading}>
              <Save size={16} />
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default ProfilePage;
