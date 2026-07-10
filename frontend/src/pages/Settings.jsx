import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  Moon,
  Sun,
  User,
  Calendar,
  Palette,
  Heart,
  Sparkles,
  LogOut,
  Camera,
  Smartphone,
  Download,
  Share,
  Plus,
  Bell,
  BellOff,
  CheckCircle2,
} from "lucide-react";
import { useAuthStore } from "../stores/authStore.js";
import { useThemeStore } from "../stores/themeStore.js";
import { useUpdateProfile, useUsers } from "../hooks/useUsers.js";
import { useLogout } from "../hooks/useAuth.js";
import { usePush } from "../hooks/usePush.js";
import { useInstallPrompt } from "../hooks/useInstallPrompt.js";
import * as userService from "../services/userService.js";
import PageHeader from "../components/common/PageHeader.jsx";
import FileUploader from "../components/common/FileUploader.jsx";
import Button from "../components/common/Button.jsx";
import FormField from "../components/common/FormField.jsx";
import DatePicker from "../components/common/DatePicker.jsx";
import { useFormValidation, required } from "../hooks/useFormValidation.js";
import { imgAvatar } from "../utils/cloudinary.js";

// Curated to stay on-theme AND keep white button text readable.
const ACCENTS = ["#e8a1bd", "#a1c2e8", "#c9b6e4", "#d67d9b", "#84a9d9"];
const DEFAULT_ACCENT = "#e8a1bd";

const SectionCard = ({ icon: Icon, title, children }) => (
  <div className="card-cosmic p-6">
    <h3 className="font-display text-lg mb-5 flex items-center gap-2.5">
      <span className="w-8 h-8 rounded-lg bg-accent/15 text-accent grid place-items-center">
        <Icon className="w-[18px] h-[18px]" />
      </span>
      {title}
    </h3>
    {children}
  </div>
);

const UserBubble = ({ u }) => (
  <div className="flex flex-col items-center gap-2">
    <div className="w-16 h-16 rounded-full overflow-hidden bg-gradient-dreamy flex items-center justify-center text-white text-xl font-semibold ring-2 ring-accent/40 ring-offset-2 ring-offset-surface-2">
      {u.avatar ? (
        <img src={imgAvatar(u.avatar, 128)} alt={u.name} className="w-full h-full object-cover" />
      ) : (
        u.name?.[0]
      )}
    </div>
    <div className="text-center">
      <p className="font-medium text-sm">{u.name}</p>
      {/* <p className="text-xs text-content-faint">@{u.username}</p> */}
    </div>
  </div>
);

const Settings = () => {
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);
  const { theme, setTheme, accentColor, setAccentColor } = useThemeStore();
  const { data: users } = useUsers();
  const updateProfile = useUpdateProfile();
  const logout = useLogout();
  const push = usePush();
  const { canInstall, installed, iosNeedsInstall, promptInstall } = useInstallPrompt();
  const { errors, validate, clearError } = useFormValidation({
    name: [required("Please enter your name")],
  });

  const [name, setName] = useState(user?.name || "");
  const [startDate, setStartDate] = useState(
    user?.relationshipStartDate?.slice(0, 10) || "",
  );
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null); // picked but not uploaded yet
  const [avatarUploading, setAvatarUploading] = useState(false);
  const avatarInputRef = useRef(null);

  // Revoke the last local preview URL on unmount to avoid a leak.
  const previewRef = useRef(null);
  previewRef.current = avatarPreview;
  useEffect(() => () => { if (previewRef.current) URL.revokeObjectURL(previewRef.current); }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!validate({ name })) return;
    try {
      // Only now (on Save) does the chosen avatar upload to Cloudinary.
      let avatarUrl;
      if (avatarFile) {
        setAvatarUploading(true);
        const res = await userService.uploadAvatar(avatarFile);
        avatarUrl = res.url;
      }
      await updateProfile.mutateAsync({
        name,
        relationshipStartDate: startDate || null,
        ...(avatarUrl ? { avatar: avatarUrl } : {}),
      });
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
      setAvatarPreview(null);
      setAvatarFile(null);
    } catch {
      if (avatarFile) toast.error("Couldn't upload the photo");
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleAccent = (color) => {
    setAccentColor(color);
    // persist quietly to the profile so the accent follows the user across devices
    userService
      .updateMe({ accentColor: color })
      .then((updated) => updateUser?.(updated))
      .catch(() => {});
  };

  const handleAvatarClick = () => {
    avatarInputRef.current?.click();
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Local preview only — nothing is uploaded until "Save profile" is clicked.
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarPreview(URL.createObjectURL(file));
    setAvatarFile(file);
    e.target.value = "";
  };

  const pair = users?.length === 2 ? users : null;
  const avatarSrc = avatarPreview || user?.avatar;

  return (
    <div className="page-container">
      <div className="space-y-6">
        <SectionCard icon={User} title="Profile">
          <form onSubmit={handleSaveProfile} noValidate className="space-y-4">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handleAvatarClick}
                aria-label="Change profile picture"
                className="relative shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-2"
              >
                <div className="w-16 h-16 rounded-full overflow-hidden bg-gradient-dreamy flex items-center justify-center text-white text-xl font-semibold ring-2 ring-accent/40 ring-offset-2 ring-offset-surface-2">
                  {avatarSrc ? (
                    <img
                      src={imgAvatar(avatarSrc, 128)}
                      alt={name}
                      className={`w-full h-full object-cover ${avatarUploading ? "opacity-60" : ""}`}
                    />
                  ) : (
                    name?.[0]
                  )}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-gradient-to-r from-accent to-accent-2 shadow-soft ring-2 ring-surface-2 flex items-center justify-center">
                  <Camera className="w-3 h-3 text-white" />
                </span>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </button>
              <FormField className="w-full" label="Your name" error={errors.name}>
                <input
                  className="input-field"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearError("name");
                  }}
                  placeholder="Your name"
                />
              </FormField>
            </div>
            <FormField>
              <DatePicker
                placeholder="Relationship start date"
                clearable
                value={startDate}
                onChange={setStartDate}
              />
            </FormField>
            {avatarFile && (
              <p className="text-xs text-content-muted">
                Click “Save profile” to apply the new photo selected.
              </p>
            )}
            <Button type="submit" disabled={updateProfile.isPending || avatarUploading}>
              {avatarUploading
                ? "Uploading photo..."
                : updateProfile.isPending
                  ? "Saving..."
                  : "Save profile"}
            </Button>
          </form>
        </SectionCard>

        <SectionCard icon={Palette} title="Appearance">
          <div className="space-y-6">
            <div>
              <p className="text-sm mb-2 text-content-muted">Theme</p>
              <div className="relative flex rounded-full bg-surface/70 dark:bg-white/5 border border-line/40 dark:border-white/10 p-1 max-w-xs">
                {[
                  { key: "light", label: "Daydream", icon: Sun },
                  { key: "dark", label: "Night sky", icon: Moon },
                ].map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTheme(key)}
                    className={`relative flex-1 flex items-center justify-center px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      theme === key ? "text-white" : "text-content-muted"
                    }`}
                  >
                    {theme === key && (
                      <motion.span
                        layoutId="theme-thumb"
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-accent to-accent-2 shadow-soft"
                        transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      <Icon className="w-4 h-4" /> {label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm mb-2 text-content-muted">Accent color</p>
              <div className="flex items-center gap-3 flex-wrap">
                {ACCENTS.map((color) => (
                  <motion.button
                    key={color}
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleAccent(color)}
                    style={{ backgroundColor: color }}
                    aria-label={`Accent ${color}`}
                    className={`w-9 h-9 rounded-full shadow-soft transition ${
                      accentColor === color
                        ? "ring-2 ring-offset-2 ring-content/50 ring-offset-surface-2 scale-110"
                        : ""
                    }`}
                  />
                ))}
                {accentColor !== DEFAULT_ACCENT && (
                  <button
                    type="button"
                    onClick={() => handleAccent(DEFAULT_ACCENT)}
                    className="text-xs text-content-muted underline underline-offset-2 hover:text-content transition"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard icon={Heart} title="Us">
          {pair ? (
            <div className="flex items-center justify-center py-2">
              <UserBubble u={pair[0]} />
              <div className="relative flex-1 max-w-[10rem] mx-4 self-start mt-8">
                <div className="h-px bg-gradient-to-r from-accent via-accent-2 to-accent" />
                <Heart className="absolute left-16 -top-[9px] -translate-x-1/2 -translate-y-1/2 size-8 text-accent fill-accent animate-float" />
                {/* <Sparkles className="absolute left-1/4 -top-3 w-3 h-3 text-accent-2 animate-twinkle" /> */}
              </div>
              <UserBubble u={pair[1]} />
            </div>
          ) : (
            <div className="grid gap-4">
              {users?.map((u) => (
                <div key={u._id} className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full overflow-hidden bg-gradient-dreamy flex items-center justify-center text-white font-semibold">
                    {u.avatar ? (
                      <img
                        src={imgAvatar(u.avatar, 96)}
                        alt={u.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      u.name?.[0]
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{u.name}</p>
                    {/* <p className="text-xs text-content-faint">@{u.username}</p>da */}
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard icon={Smartphone} title="App & Notifications">
          <div className="space-y-5">
            {/* Install */}
            <div>
              <p className="text-sm font-medium mb-1">Install app</p>
              {installed ? (
                <p className="text-xs text-content-muted flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-green-500" /> Installed on this device
                </p>
              ) : iosNeedsInstall ? (
                <p className="text-xs text-content-muted flex flex-wrap items-center gap-1">
                  In Safari, tap <Share className="w-3.5 h-3.5 text-accent" /> Share →
                  <Plus className="w-3.5 h-3.5 text-accent" /> “Add to Home Screen”.
                </p>
              ) : canInstall ? (
                <button onClick={promptInstall} className="btn-secondary !py-2 text-sm">
                  <Download className="w-4 h-4" /> Install Our Universe
                </button>
              ) : (
                <p className="text-xs text-content-muted">
                  Open this site in Chrome or Safari on your phone to install it.
                </p>
              )}
            </div>

            {/* Notifications */}
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium">Push notifications</p>
                  <p className="text-xs text-content-muted">
                    Get a love note when your partner adds something.
                  </p>
                </div>
                {push.supported ? (
                  push.isSubscribed ? (
                    <button
                      onClick={push.unsubscribe}
                      disabled={push.busy}
                      className="btn-secondary !py-2 text-sm shrink-0"
                    >
                      <BellOff className="w-4 h-4" /> Off
                    </button>
                  ) : (
                    <button
                      onClick={() => push.subscribe()}
                      disabled={push.busy}
                      className="btn-primary !py-2 text-sm shrink-0"
                    >
                      <Bell className="w-4 h-4" /> Enable
                    </button>
                  )
                ) : (
                  <span className="text-xs text-content-faint shrink-0">Unsupported</span>
                )}
              </div>
              {push.permission === 'denied' && (
                <p className="text-[11px] text-red-400 mt-2">
                  Notifications are blocked — re-enable them in your browser/site settings.
                </p>
              )}
              {push.isSubscribed && (
                <button
                  onClick={push.sendTest}
                  className="text-xs text-accent font-semibold underline underline-offset-2 mt-2"
                >
                  Send a test notification
                </button>
              )}
            </div>
          </div>
        </SectionCard>

        <button
          onClick={() => logout.mutate()}
          className="w-full flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold text-red-400 border border-red-400/30 hover:bg-red-400/10 transition"
        >
          <LogOut className="w-4 h-4" /> Sign out
        </button>
      </div>
    </div>
  );
};

export default Settings;
