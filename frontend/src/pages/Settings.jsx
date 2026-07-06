import { useState } from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun, User, Calendar, Palette } from 'lucide-react';
import { useAuthStore } from '../stores/authStore.js';
import { useThemeStore } from '../stores/themeStore.js';
import { useUpdateProfile, useUsers } from '../hooks/useUsers.js';
import PageHeader from '../components/common/PageHeader.jsx';
import FileUploader from '../components/common/FileUploader.jsx';
import Button from '../components/common/Button.jsx';

const ACCENTS = ['#e8a1bd', '#a1c2e8', '#c9b6e4', '#f6c667', '#8fd3b6'];

const Settings = () => {
  const user = useAuthStore((s) => s.user);
  const { theme, toggleTheme, accentColor, setAccentColor } = useThemeStore();
  const { data: users } = useUsers();
  const updateProfile = useUpdateProfile();

  const [name, setName] = useState(user?.name || '');
  const [startDate, setStartDate] = useState(user?.relationshipStartDate?.slice(0, 10) || '');

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile.mutate({ name, relationshipStartDate: startDate || null });
  };

  return (
    <div className="page-container max-w-3xl">
      <PageHeader title="Settings" subtitle="Make our universe feel like home" />

      <div className="space-y-6">
        <div className="card-soft p-6">
          <h3 className="font-display text-lg mb-4 flex items-center gap-2"><User className="w-5 h-5" /> Profile</h3>
          <form onSubmit={handleSaveProfile} className="space-y-3">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full overflow-hidden bg-gradient-dreamy flex items-center justify-center text-white text-xl font-semibold shrink-0">
                {user?.avatar ? <img src={user.avatar} alt={name} className="w-full h-full object-cover" /> : name?.[0]}
              </div>
              <div className="flex-1">
                <FileUploader label="Change profile picture" accept="image/*" onUploaded={(res) => updateProfile.mutate({ avatar: res.url })} />
              </div>
            </div>
            <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
            <div>
              <label className="text-xs text-ink/50 flex items-center gap-1 mb-1"><Calendar className="w-3.5 h-3.5" /> Relationship start date</label>
              <input type="date" className="input-field" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <Button type="submit">Save profile</Button>
          </form>
        </div>

        <div className="card-soft p-6">
          <h3 className="font-display text-lg mb-4">Appearance</h3>
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm">Theme</span>
            <button onClick={toggleTheme} className="btn-secondary">
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              {theme === 'light' ? 'Switch to dark' : 'Switch to light'}
            </button>
          </div>
          <div>
            <p className="text-sm mb-2 flex items-center gap-1"><Palette className="w-4 h-4" /> Accent color</p>
            <div className="flex gap-3">
              {ACCENTS.map((color) => (
                <motion.button
                  key={color}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setAccentColor(color)}
                  style={{ backgroundColor: color }}
                  className={`w-9 h-9 rounded-full shadow-soft ${accentColor === color ? 'ring-2 ring-offset-2 ring-ink/50' : ''}`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="card-soft p-6">
          <h3 className="font-display text-lg mb-4">Us</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {users?.map((u) => (
              <div key={u._id} className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full overflow-hidden bg-gradient-dreamy flex items-center justify-center text-white font-semibold">
                  {u.avatar ? <img src={u.avatar} alt={u.name} className="w-full h-full object-cover" /> : u.name?.[0]}
                </div>
                <div>
                  <p className="font-medium">{u.name}</p>
                  <p className="text-xs text-ink/50">@{u.username}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
