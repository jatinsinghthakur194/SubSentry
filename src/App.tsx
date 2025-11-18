import { useState, useEffect } from 'react';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import { AddSubscription } from './components/AddSubscription';
import { SubscriptionDetail } from './components/SubscriptionDetail';
import { Settings } from './components/Settings';
import { Toaster, toast } from 'sonner@2.0.3';
import { supabase } from './utils/supabase/client';
import { apiClient } from './utils/api';
import jsPDF from 'jspdf';

export interface Subscription {
  id: string;
  name: string;
  category: string;
  price: number;
  currency: string;
  billingCycle: 'monthly' | 'yearly' | 'quarterly';
  renewalDate: string;
  logo?: string;
  color?: string;
  alerts: {
    oneDayBefore: boolean;
    threeDaysBefore: boolean;
    sevenDaysBefore: boolean;
    emailNotifications: boolean;
    pushNotifications: boolean;
  };
}

export type View = 'login' | 'dashboard' | 'add' | 'detail' | 'settings';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('login');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('User');
  const [notificationPreferences, setNotificationPreferences] = useState({
    emailNotifications: true,
    pushNotifications: false,
    weeklySummary: true,
  });

  // Check for existing session on mount
  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) {
        apiClient.setAccessToken(session.access_token);
        setIsAuthenticated(true);
        setCurrentView('dashboard');
        setUserName(session.user?.user_metadata?.name || 'User');
        
        // Load notification preferences from user metadata
        const prefs = session.user?.user_metadata?.notificationPreferences;
        if (prefs) {
          setNotificationPreferences({
            emailNotifications: prefs.emailNotifications !== undefined ? prefs.emailNotifications : true,
            pushNotifications: prefs.pushNotifications !== undefined ? prefs.pushNotifications : false,
            weeklySummary: prefs.weeklySummary !== undefined ? prefs.weeklySummary : true,
          });
        }
        
        await loadSubscriptions();
      }
    } catch (error) {
      console.error('Error checking session:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSubscriptions = async () => {
    try {
      const { subscriptions: subs } = await apiClient.getSubscriptions();
      setSubscriptions(subs || []);
    } catch (error) {
      console.error('Error loading subscriptions:', error);
      toast.error('Failed to load subscriptions');
    }
  };

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleLogin = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (data.session?.access_token) {
        apiClient.setAccessToken(data.session.access_token);
        setIsAuthenticated(true);
        setUserName(data.user?.user_metadata?.name || 'User');
        setCurrentView('dashboard');
        
        // Load notification preferences from user metadata
        const prefs = data.user?.user_metadata?.notificationPreferences;
        if (prefs) {
          setNotificationPreferences({
            emailNotifications: prefs.emailNotifications !== undefined ? prefs.emailNotifications : true,
            pushNotifications: prefs.pushNotifications !== undefined ? prefs.pushNotifications : false,
            weeklySummary: prefs.weeklySummary !== undefined ? prefs.weeklySummary : true,
          });
        }
        
        toast.success('Welcome back to SubSentry!');
        await loadSubscriptions();
      }
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error(error.message || 'Failed to login');
      throw error;
    }
  };

  const handleSignup = async (email: string, password: string, name: string) => {
    try {
      await apiClient.signup(email, password, name);
      
      // Now sign in
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (data.session?.access_token) {
        apiClient.setAccessToken(data.session.access_token);
        setIsAuthenticated(true);
        setUserName(name);
        setCurrentView('dashboard');
        toast.success('Account created successfully!');
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      toast.error(error.message || 'Failed to create account');
      throw error;
    }
  };

  const handleAddSubscription = async (subscription: Subscription) => {
    try {
      const { subscription: newSub } = await apiClient.createSubscription(subscription);
      setSubscriptions([...subscriptions, newSub]);
      setCurrentView('dashboard');
      toast.success('Subscription added successfully!');
    } catch (error) {
      console.error('Error adding subscription:', error);
      toast.error('Failed to add subscription');
    }
  };

  const handleUpdateSubscription = async (updatedSubscription: Subscription) => {
    try {
      await apiClient.updateSubscription(updatedSubscription);
      setSubscriptions(
        subscriptions.map((sub) =>
          sub.id === updatedSubscription.id ? updatedSubscription : sub
        )
      );
      toast.success('Subscription updated!');
    } catch (error) {
      console.error('Error updating subscription:', error);
      toast.error('Failed to update subscription');
    }
  };

  const handleDeleteSubscription = async (id: string) => {
    try {
      await apiClient.deleteSubscription(id);
      setSubscriptions(subscriptions.filter((sub) => sub.id !== id));
      setCurrentView('dashboard');
      toast.success('Subscription deleted');
    } catch (error) {
      console.error('Error deleting subscription:', error);
      toast.error('Failed to delete subscription');
    }
  };

  const handleViewDetail = (subscription: Subscription) => {
    setSelectedSubscription(subscription);
    setCurrentView('detail');
  };

  const handleEditSubscription = (subscription: Subscription) => {
    setSelectedSubscription(subscription);
    setCurrentView('add');
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const handleUpdateNotificationPreferences = async (preferences: {
    emailNotifications: boolean;
    pushNotifications: boolean;
    weeklySummary: boolean;
  }) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not found');

      // Update user metadata with notification preferences
      const { error } = await supabase.auth.updateUser({
        data: {
          notificationPreferences: preferences,
        },
      });

      if (error) throw error;

      // Update local state
      setNotificationPreferences(preferences);
    } catch (error: any) {
      console.error('Error updating notification preferences:', error);
      throw error;
    }
  };

  const handleChangePassword = async (currentPassword: string, newPassword: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !user.email) throw new Error('User not found');

      // First verify current password by attempting to sign in
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });

      if (signInError) {
        throw new Error('Current password is incorrect');
      }

      // Update the access token if sign-in was successful
      if (signInData?.session?.access_token) {
        apiClient.setAccessToken(signInData.session.access_token);
      }

      // If current password is correct, update to new password
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        throw new Error(updateError.message || 'Failed to update password');
      }
    } catch (error: any) {
      console.error('Error changing password:', error);
      throw error;
    }
  };

  const handleExportData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not found');

      // Create PDF
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      let yPosition = 20;

      // Header
      doc.setFontSize(20);
      doc.setTextColor(20, 184, 166); // Teal color
      doc.text('SubSentry Data Export', pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 10;

      // Date
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${new Date().toLocaleString()}`, pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 15;

      // User Information Section
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text('User Information', 20, yPosition);
      yPosition += 8;

      doc.setFontSize(11);
      doc.text(`Full Name: ${userName}`, 20, yPosition);
      yPosition += 7;
      doc.text(`Email: ${user.email || 'N/A'}`, 20, yPosition);
      yPosition += 7;
      doc.text(`Account Created: ${new Date(user.created_at).toLocaleDateString()}`, 20, yPosition);
      yPosition += 15;

      // Subscriptions Section
      if (subscriptions.length > 0) {
        doc.setFontSize(14);
        doc.text(`Subscriptions (${subscriptions.length})`, 20, yPosition);
        yPosition += 10;

        // Table headers
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        const tableStartY = yPosition;
        let tableX = 20;
        
        // Headers
        doc.text('Name', tableX, yPosition);
        tableX += 45;
        doc.text('Category', tableX, yPosition);
        tableX += 35;
        doc.text('Price', tableX, yPosition);
        tableX += 25;
        doc.text('Cycle', tableX, yPosition);
        tableX += 25;
        doc.text('Renewal Date', tableX, yPosition);
        yPosition += 8;

        // Draw line under headers
        doc.setDrawColor(200, 200, 200);
        doc.line(20, yPosition - 2, pageWidth - 20, yPosition - 2);
        yPosition += 5;

        // Subscription rows
        doc.setFont('helvetica', 'normal');
        subscriptions.forEach((sub, index) => {
          // Check if we need a new page
          if (yPosition > pageHeight - 30) {
            doc.addPage();
            yPosition = 20;
          }

          tableX = 20;
          doc.setFontSize(9);
          
          // Name
          const nameText = doc.splitTextToSize(sub.name, 40);
          doc.text(nameText, tableX, yPosition);
          tableX += 45;
          
          // Category
          doc.text(sub.category, tableX, yPosition);
          tableX += 35;
          
          // Price
          doc.text(`${sub.currency} ${sub.price.toFixed(2)}`, tableX, yPosition);
          tableX += 25;
          
          // Billing Cycle
          doc.text(sub.billingCycle.charAt(0).toUpperCase() + sub.billingCycle.slice(1), tableX, yPosition);
          tableX += 25;
          
          // Renewal Date
          const renewalDate = new Date(sub.renewalDate).toLocaleDateString();
          doc.text(renewalDate, tableX, yPosition);
          
          yPosition += 8;

          // Draw line between rows
          if (index < subscriptions.length - 1) {
            doc.setDrawColor(240, 240, 240);
            doc.line(20, yPosition - 2, pageWidth - 20, yPosition - 2);
            yPosition += 3;
          }
        });

        yPosition += 10;

        // Summary
        const monthlyTotal = subscriptions.reduce((total, sub) => {
          const monthlyPrice =
            sub.billingCycle === 'monthly'
              ? sub.price
              : sub.billingCycle === 'yearly'
              ? sub.price / 12
              : sub.price / 3;
          return total + monthlyPrice;
        }, 0);

        const yearlyTotal = monthlyTotal * 12;

        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('Summary', 20, yPosition);
        yPosition += 8;

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Total Monthly Spend: $${monthlyTotal.toFixed(2)}`, 20, yPosition);
        yPosition += 7;
        doc.text(`Total Yearly Spend: $${yearlyTotal.toFixed(2)}`, 20, yPosition);
      } else {
        doc.setFontSize(11);
        doc.text('No subscriptions found.', 20, yPosition);
      }

      // Footer
      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(
          `Page ${i} of ${totalPages}`,
          pageWidth / 2,
          pageHeight - 10,
          { align: 'center' }
        );
      }

      // Save PDF
      const fileName = `SubSentry_Export_${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);
      toast.success('Data exported successfully as PDF!');
    } catch (error: any) {
      console.error('Error exporting data:', error);
      toast.error(error.message || 'Failed to export data');
      throw error;
    }
  };

  if (!isAuthenticated) {
    return (
      <>
        <Login onLogin={handleLogin} onSignup={handleSignup} />
        <Toaster position="top-center" richColors />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50/30 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 transition-colors duration-300">
      {currentView === 'dashboard' && (
        <Dashboard
          subscriptions={subscriptions}
          onAddSubscription={() => {
            setSelectedSubscription(null);
            setCurrentView('add');
          }}
          onViewDetail={handleViewDetail}
          onNavigateToSettings={() => setCurrentView('settings')}
          darkMode={darkMode}
          userName={userName}
        />
      )}

      {currentView === 'add' && (
        <AddSubscription
          onBack={() => setCurrentView('dashboard')}
          onSave={handleAddSubscription}
          onUpdate={handleUpdateSubscription}
          subscription={selectedSubscription}
        />
      )}

      {currentView === 'detail' && selectedSubscription && (
        <SubscriptionDetail
          subscription={selectedSubscription}
          onBack={() => setCurrentView('dashboard')}
          onEdit={() => handleEditSubscription(selectedSubscription)}
          onDelete={handleDeleteSubscription}
          onUpdate={handleUpdateSubscription}
        />
      )}

      {currentView === 'settings' && (
        <Settings
          onBack={() => setCurrentView('dashboard')}
          darkMode={darkMode}
          onToggleDarkMode={toggleDarkMode}
          onLogout={async () => {
            await supabase.auth.signOut();
            apiClient.setAccessToken(null);
            setIsAuthenticated(false);
            setSubscriptions([]);
            setCurrentView('login');
            toast.success('Logged out successfully');
          }}
          notificationPreferences={notificationPreferences}
          onUpdateNotificationPreferences={handleUpdateNotificationPreferences}
          onExportData={handleExportData}
          subscriptions={subscriptions}
          userName={userName}
          onChangePassword={handleChangePassword}
        />
      )}

      <Toaster position="top-center" richColors />
    </div>
  );
}