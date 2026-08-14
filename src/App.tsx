import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { DemoRoleSwitcherBar } from './components/common/DemoRoleSwitcherBar';
import { ToastContainer } from './components/common/ToastContainer';

// Dashboard & School Views
import { SchoolDashboardLayout } from './components/dashboard/SchoolDashboardLayout';
import { DashboardOverview } from './components/dashboard/DashboardOverview';
import { WebsitePagesManager } from './components/dashboard/WebsitePagesManager';
import { NavigationManager } from './components/dashboard/NavigationManager';
import { ContentManagerView } from './components/dashboard/ContentManagerView';
import { MediaLibraryView } from './components/dashboard/MediaLibraryView';
import { SubdomainSettingsView } from './components/dashboard/SubdomainSettingsView';
import { SchoolSettingsView } from './components/dashboard/SchoolSettingsView';
import { SchoolTemplatesManagerView } from './components/dashboard/SchoolTemplatesManagerView';

// Editor Views
import { EditorLayout } from './components/editor/EditorLayout';

// Admin Views
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminOverview } from './components/admin/AdminOverview';
import { AdminSchoolsView } from './components/admin/AdminSchoolsView';
import { AdminWebsitesView } from './components/admin/AdminWebsitesView';
import { AdminTemplatesView } from './components/admin/AdminTemplatesView';
import { AdminSubdomainsView } from './components/admin/AdminSubdomainsView';
import { AdminLogsView } from './components/admin/AdminLogsView';

// Auth & Onboarding
import { LoginView } from './components/auth/LoginView';
import { RegisterView } from './components/auth/RegisterView';
import { OnboardingWizard } from './components/onboarding/OnboardingWizard';

// Public Live View
import { PublicSchoolSite } from './components/public/PublicSchoolSite';

const AppContent: React.FC = () => {
  const { currentRoute } = useApp();

  // Render according to route
  const renderCurrentView = () => {
    // 1. Live Public Website Route
    if (currentRoute.startsWith('/site') || currentRoute === '/preview') {
      return <PublicSchoolSite />;
    }

    // 2. Visual Editor Route
    if (currentRoute.startsWith('/editor')) {
      return <EditorLayout />;
    }

    // 3. Auth Routes
    if (currentRoute === '/login') {
      return <LoginView />;
    }

    if (currentRoute === '/register') {
      return <RegisterView />;
    }

    if (currentRoute === '/onboarding') {
      return <OnboardingWizard />;
    }

    // 4. Admin Portal Routes
    if (currentRoute.startsWith('/admin')) {
      if (currentRoute === '/admin/schools') {
        return (
          <AdminLayout>
            <AdminSchoolsView />
          </AdminLayout>
        );
      }
      if (currentRoute === '/admin/websites') {
        return (
          <AdminLayout>
            <AdminWebsitesView />
          </AdminLayout>
        );
      }
      if (currentRoute === '/admin/templates') {
        return (
          <AdminLayout>
            <AdminTemplatesView />
          </AdminLayout>
        );
      }
      if (currentRoute === '/admin/subdomains') {
        return (
          <AdminLayout>
            <AdminSubdomainsView />
          </AdminLayout>
        );
      }
      if (currentRoute === '/admin/logs') {
        return (
          <AdminLayout>
            <AdminLogsView />
          </AdminLayout>
        );
      }
      return (
        <AdminLayout>
          <AdminOverview />
        </AdminLayout>
      );
    }

    // 5. School User Dashboard Routes (Default)
    if (currentRoute === '/dashboard/templates' || currentRoute === '/dashboard/website/templates') {
      return (
        <SchoolDashboardLayout>
          <SchoolTemplatesManagerView />
        </SchoolDashboardLayout>
      );
    }

    if (currentRoute === '/dashboard/pages' || currentRoute === '/dashboard/website/pages') {
      return (
        <SchoolDashboardLayout>
          <WebsitePagesManager />
        </SchoolDashboardLayout>
      );
    }

    if (currentRoute === '/dashboard/navigation' || currentRoute === '/dashboard/website/navigation') {
      return (
        <SchoolDashboardLayout>
          <NavigationManager />
        </SchoolDashboardLayout>
      );
    }

    if (currentRoute === '/dashboard/content' || currentRoute.startsWith('/dashboard/content/')) {
      return (
        <SchoolDashboardLayout>
          <ContentManagerView />
        </SchoolDashboardLayout>
      );
    }

    if (currentRoute === '/dashboard/media') {
      return (
        <SchoolDashboardLayout>
          <MediaLibraryView />
        </SchoolDashboardLayout>
      );
    }

    if (currentRoute === '/dashboard/subdomain') {
      return (
        <SchoolDashboardLayout>
          <SubdomainSettingsView />
        </SchoolDashboardLayout>
      );
    }

    if (currentRoute === '/dashboard/settings') {
      return (
        <SchoolDashboardLayout>
          <SchoolSettingsView />
        </SchoolDashboardLayout>
      );
    }

    // Default: School Dashboard Overview
    return (
      <SchoolDashboardLayout>
        <DashboardOverview />
      </SchoolDashboardLayout>
    );
  };

  const isEditorOrPublic = currentRoute.startsWith('/editor') || currentRoute.startsWith('/site');

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-900 antialiased selection:bg-blue-600 selection:text-white">
      {/* Top Demo Toolbar Switcher (Always accessible unless full public view is toggled cleanly, but available in demo mode) */}
      {!isEditorOrPublic && <DemoRoleSwitcherBar />}
      {isEditorOrPublic && <DemoRoleSwitcherBar />}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col">
        {renderCurrentView()}
      </main>

      {/* Global Notifications */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
