import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth.js';
import authService from '../services/authService.js';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors, isSubmitting: isProfileSubmitting },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      bio: user?.bio || '',
      favouriteLanguage: user?.favouriteLanguage || '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPasswordForm,
    watch,
    formState: { errors: passwordErrors, isSubmitting: isPasswordSubmitting },
  } = useForm();

  const newPassword = watch('newPassword');

  const onProfileSubmit = async (values) => {
    try {
      await updateProfile(values);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update profile');
    }
  };

  const onPasswordSubmit = async (values) => {
    try {
      await authService.changePassword(values);
      toast.success('Password changed successfully');
      resetPasswordForm();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not change password');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold font-display mb-6">Profile</h1>

      <div className="glass-card p-8 mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="h-16 w-16 rounded-full bg-primary-600 text-white flex items-center justify-center text-xl font-semibold font-display">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-bold font-display">{user?.name}</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
            </div>
          </div>

          <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Name</label>
              <input
                className="input-field"
                {...registerProfile('name', {
                  required: 'Name is required',
                  minLength: { value: 2, message: 'Name is too short' },
                })}
              />
              {profileErrors.name && (
                <p className="mt-1 text-xs text-red-500">{profileErrors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Bio</label>
              <textarea
                rows={3}
                maxLength={200}
                placeholder="Tell us a bit about yourself..."
                className="input-field resize-none"
                {...registerProfile('bio')}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Favourite language</label>
              <select className="input-field" {...registerProfile('favouriteLanguage')}>
                <option value="">Select a language</option>
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
              </select>
            </div>

            <button type="submit" disabled={isProfileSubmitting} className="btn-primary">
              {isProfileSubmitting ? 'Saving...' : 'Save changes'}
            </button>
          </form>
        </div>

        <div className="glass-card p-8">
          <h2 className="text-lg font-semibold font-display mb-4">Change password</h2>
          <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Current password</label>
              <input
                type="password"
                className="input-field"
                {...registerPassword('currentPassword', {
                  required: 'Current password is required',
                })}
              />
              {passwordErrors.currentPassword && (
                <p className="mt-1 text-xs text-red-500">
                  {passwordErrors.currentPassword.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">New password</label>
              <input
                type="password"
                className="input-field"
                {...registerPassword('newPassword', {
                  required: 'New password is required',
                  minLength: { value: 6, message: 'Must be at least 6 characters' },
                })}
              />
              {passwordErrors.newPassword && (
                <p className="mt-1 text-xs text-red-500">
                  {passwordErrors.newPassword.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Confirm new password</label>
              <input
                type="password"
                className="input-field"
                {...registerPassword('confirmNewPassword', {
                  validate: (value) => value === newPassword || 'Passwords do not match',
                })}
              />
              {passwordErrors.confirmNewPassword && (
                <p className="mt-1 text-xs text-red-500">
                  {passwordErrors.confirmNewPassword.message}
                </p>
              )}
            </div>

            <button type="submit" disabled={isPasswordSubmitting} className="btn-secondary">
              {isPasswordSubmitting ? 'Updating...' : 'Change password'}
            </button>
          </form>
      </div>
    </div>
  );
}
