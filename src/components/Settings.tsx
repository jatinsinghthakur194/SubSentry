import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { toast } from 'sonner@2.0.3';
import {
  ArrowLeft,
  User,
  Moon,
  Bell,
  Shield,
  LogOut,
  Mail,
  Download,
} from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';

interface SettingsProps {
  onBack: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onLogout: () => void;
  userName?: string;
  userEmail?: string;
  onUpdateProfile?: (name: string, email: string) => Promise<void>;
  onChangePassword?: (currentPassword: string, newPassword: string) => Promise<void>;
  onExportData?: () => Promise<void>;
  subscriptions?: any[];
  notificationPreferences?: {
    emailNotifications: boolean;
    pushNotifications: boolean;
    weeklySummary: boolean;
  };
  onUpdateNotificationPreferences?: (preferences: {
    emailNotifications: boolean;
    pushNotifications: boolean;
    weeklySummary: boolean;
  }) => Promise<void>;
}

export function Settings({
  onBack,
  darkMode,
  onToggleDarkMode,
  onLogout,
  userName = 'User',
  userEmail = '',
  onUpdateProfile,
  onChangePassword,
  onExportData,
  subscriptions = [],
  notificationPreferences = {
    emailNotifications: true,
    pushNotifications: false,
    weeklySummary: true,
  },
  onUpdateNotificationPreferences,
}: SettingsProps) {
  const [name, setName] = useState(userName);
  const [email, setEmail] = useState(userEmail);
  const [isSaving, setIsSaving] = useState(false);
  
  // Change Password Dialog State
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    setName(userName);
    setEmail(userEmail);
  }, [userName, userEmail]);

  const handleSave = async () => {
    if (!onUpdateProfile) return;
    
    if (!name.trim()) {
      toast.error('Full name is required');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }

    setIsSaving(true);
    try {
      await onUpdateProfile(name.trim(), email.trim());
      toast.success('Profile updated successfully!');
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!onChangePassword) return;

    if (!currentPassword) {
      toast.error('Current password is required');
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    setIsChangingPassword(true);
    try {
      await onChangePassword(currentPassword, newPassword);
      toast.success('Password changed successfully!');
      setIsChangePasswordOpen(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      console.error('Error changing password:', error);
      toast.error(error.message || 'Failed to change password');
    } finally {
      setIsChangingPassword(false);
    }
  };


  return (
    <div className="min-h-screen py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Header */}
          <div className="mb-8">
            <Button
              onClick={onBack}
              variant="ghost"
              className="mb-4 -ml-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Dashboard
            </Button>
            <h1 className="text-slate-900 dark:text-white mb-2">Settings</h1>
            <p className="text-slate-500 dark:text-slate-400">
              Manage your account and preferences
            </p>
          </div>

          {/* Profile Section */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-lg shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-100 dark:border-slate-800 mb-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-teal-100 dark:bg-teal-900/30 rounded-xl flex items-center justify-center">
                <User className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              </div>
              <div>
                <h2 className="text-slate-900 dark:text-white">Profile</h2>
                <p className="text-slate-500 dark:text-slate-400">
                  Your account information
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-slate-700 dark:text-slate-300">
                  Full Name
                </Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-12 rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-700 dark:text-slate-300">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>

              <Button 
                onClick={handleSave}
                disabled={isSaving}
                className="w-full sm:w-auto h-12 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white rounded-xl shadow-lg shadow-teal-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>

          {/* Appearance */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-lg shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-100 dark:border-slate-800 mb-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                <Moon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <h2 className="text-slate-900 dark:text-white">Appearance</h2>
                <p className="text-slate-500 dark:text-slate-400">
                  Customize how SubSentry looks
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
              <Label htmlFor="dark-mode" className="flex-1 cursor-pointer">
                <div>
                  <p className="text-slate-900 dark:text-white">Dark Mode</p>
                  <p className="text-slate-500 dark:text-slate-400">
                    Switch to dark theme
                  </p>
                </div>
              </Label>
              <Switch
                id="dark-mode"
                checked={darkMode}
                onCheckedChange={onToggleDarkMode}
              />
            </div>
          </div>

          {/* Notifications */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-lg shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-100 dark:border-slate-800 mb-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                <Bell className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h2 className="text-slate-900 dark:text-white">Notifications</h2>
                <p className="text-slate-500 dark:text-slate-400">
                  Manage your notification preferences
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                <Label htmlFor="email-notif" className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                    <div>
                      <p className="text-slate-900 dark:text-white">
                        Email Notifications
                      </p>
                      <p className="text-slate-500 dark:text-slate-400">
                        Receive renewal reminders via email
                      </p>
                    </div>
                  </div>
                </Label>
                <Switch
                  id="email-notif"
                  checked={notificationPreferences.emailNotifications}
                  onCheckedChange={async (checked) => {
                    if (onUpdateNotificationPreferences) {
                      try {
                        await onUpdateNotificationPreferences({
                          ...notificationPreferences,
                          emailNotifications: checked,
                        });
                        toast.success(
                          checked 
                            ? 'Email notifications enabled' 
                            : 'Email notifications disabled'
                        );
                      } catch (error: any) {
                        toast.error(error.message || 'Failed to update preferences');
                      }
                    }
                  }}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                <Label htmlFor="push-notif" className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-3">
                    <Bell className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                    <div>
                      <p className="text-slate-900 dark:text-white">
                        Push Notifications
                      </p>
                      <p className="text-slate-500 dark:text-slate-400">
                        Get instant alerts on your device
                      </p>
                    </div>
                  </div>
                </Label>
                <Switch
                  id="push-notif"
                  checked={notificationPreferences.pushNotifications}
                  onCheckedChange={async (checked) => {
                    if (onUpdateNotificationPreferences) {
                      try {
                        await onUpdateNotificationPreferences({
                          ...notificationPreferences,
                          pushNotifications: checked,
                        });
                        toast.success(
                          checked 
                            ? 'Push notifications enabled' 
                            : 'Push notifications disabled'
                        );
                      } catch (error: any) {
                        toast.error(error.message || 'Failed to update preferences');
                      }
                    }
                  }}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                <Label htmlFor="weekly-summary" className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                    <div>
                      <p className="text-slate-900 dark:text-white">Weekly Summary</p>
                      <p className="text-slate-500 dark:text-slate-400">
                        Get a weekly overview of your subscriptions
                      </p>
                    </div>
                  </div>
                </Label>
                <Switch
                  id="weekly-summary"
                  checked={notificationPreferences.weeklySummary}
                  onCheckedChange={async (checked) => {
                    if (onUpdateNotificationPreferences) {
                      try {
                        await onUpdateNotificationPreferences({
                          ...notificationPreferences,
                          weeklySummary: checked,
                        });
                        toast.success(
                          checked 
                            ? 'Weekly summary enabled' 
                            : 'Weekly summary disabled'
                        );
                      } catch (error: any) {
                        toast.error(error.message || 'Failed to update preferences');
                      }
                    }
                  }}
                />
              </div>
            </div>
          </div>

          {/* Security */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-lg shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-100 dark:border-slate-800 mb-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center">
                <Shield className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h2 className="text-slate-900 dark:text-white">Security</h2>
                <p className="text-slate-500 dark:text-slate-400">
                  Manage your security settings
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <Button
                variant="outline"
                onClick={() => setIsChangePasswordOpen(true)}
                className="w-full justify-start h-12 rounded-xl border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Change Password
              </Button>
            </div>
          </div>

          {/* Data & Privacy */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-lg shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-100 dark:border-slate-800 mb-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                <Download className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h2 className="text-slate-900 dark:text-white">Data & Privacy</h2>
                <p className="text-slate-500 dark:text-slate-400">
                  Control your data
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <Button
                variant="outline"
                onClick={async () => {
                  if (!onExportData) return;
                  setIsExporting(true);
                  try {
                    await onExportData();
                  } catch (error: any) {
                    console.error('Error exporting data:', error);
                    toast.error(error.message || 'Failed to export data');
                  } finally {
                    setIsExporting(false);
                  }
                }}
                disabled={isExporting}
                className="w-full justify-start h-12 rounded-xl border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
              >
                <Download className="w-5 h-5 mr-3" />
                {isExporting ? 'Exporting...' : 'Export My Data'}
              </Button>
            </div>
          </div>

          {/* Logout */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-lg shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-100 dark:border-slate-800">
            <Button
              onClick={onLogout}
              variant="outline"
              className="w-full justify-center h-12 rounded-xl border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <LogOut className="w-5 h-5 mr-2" />
              Logout
            </Button>
          </div>

          {/* Footer */}
          <div className="text-center mt-8 text-slate-500 dark:text-slate-400">
            <p>SubSentry v1.0.0</p>
            <p className="mt-2">
              Made with care to protect your subscriptions
            </p>
          </div>
        </motion.div>
      </div>

      {/* Change Password Dialog */}
      <Dialog open={isChangePasswordOpen} onOpenChange={setIsChangePasswordOpen}>
        <DialogContent className="max-w-md w-[90vw] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700">
          <DialogHeader className="pr-100">
            <DialogTitle className="text-slate-900 dark:text-white text-xl font-semibold ">Change Password</DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              Enter your current password and choose a new one
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="current-password" className="text-slate-700 dark:text-slate-300 text-sm font-medium">
                Current Password
              </Label>
              <Input
                id="current-password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="h-11 rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800"
                placeholder="Enter current password"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password" className="text-slate-700 dark:text-slate-300 text-sm font-medium">
                New Password
              </Label>
              <Input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="h-11 rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800"
                placeholder="Enter new password"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password" className="text-slate-700 dark:text-slate-300 text-sm font-medium">
                Confirm New Password
              </Label>
              <Input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="h-11 rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800"
                placeholder="Confirm new password"
              />
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setIsChangePasswordOpen(false)}
              disabled={isChangingPassword}
              className="h-11 rounded-xl"
            >
              Cancel
            </Button>
            <Button
              onClick={handleChangePassword}
              disabled={isChangingPassword}
              className="h-11 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white rounded-xl"
            >
              {isChangingPassword ? 'Changing...' : 'Change Password'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
