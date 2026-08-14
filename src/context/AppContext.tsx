import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserRole,
  SchoolUser,
  WebsiteData,
  SectionItem,
  NavigationItem,
  PageItem,
  MediaItem,
  TemplateItem,
  SubdomainItem,
  ActivityLogItem,
  DeviceViewport,
  SelectedEditorElement,
} from '../types';
import {
  INITIAL_SCHOOL,
  INITIAL_WEBSITE,
  MOCK_TEMPLATES,
  MOCK_MEDIA_ITEMS,
  MOCK_ALL_SCHOOLS,
  MOCK_ALL_WEBSITES,
  MOCK_SUBDOMAINS,
  MOCK_ACTIVITY_LOGS,
} from '../data/mockData';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'error' | 'warning';
  title: string;
  message?: string;
}

interface AppContextType {
  // Navigation & Routing
  currentRoute: string;
  navigate: (route: string) => void;
  
  // Auth & Role
  currentUserRole: UserRole;
  currentSchool: SchoolUser;
  setCurrentSchool: React.Dispatch<React.SetStateAction<SchoolUser>>;
  setCurrentUserRole: (role: UserRole) => void;
  switchRole: (role: UserRole) => void;
  login: (email: string, role?: UserRole) => void;
  logout: () => void;
  registerSchool: (data: Partial<SchoolUser>) => void;
  
  // Website Builder & Editor State
  website: WebsiteData;
  setWebsite: React.Dispatch<React.SetStateAction<WebsiteData>>;
  updateWebsite: (updated: Partial<WebsiteData>) => void;
  updateSection: (sectionId: string, updatedFields: Partial<SectionItem>) => void;
  reorderSections: (newSections: SectionItem[]) => void;
  addSection: (section: SectionItem, insertAtIndex?: number) => void;
  removeSection: (sectionId: string) => void;
  duplicateSection: (sectionId: string) => void;
  moveSection: (sectionId: string, direction: 'up' | 'down') => void;
  
  // Editor UI State
  deviceViewport: DeviceViewport;
  setDeviceViewport: (viewport: DeviceViewport) => void;
  selectedElement: SelectedEditorElement | null;
  setSelectedElement: (el: SelectedEditorElement | null) => void;
  isPreviewMode: boolean;
  setIsPreviewMode: (val: boolean) => void;
  editorSaveState: 'saved' | 'saving';
  publishWebsite: () => void;
  isPublishModalOpen: boolean;
  setIsPublishModalOpen: (val: boolean) => void;
  isAddSectionModalOpen: boolean;
  setIsAddSectionModalOpen: (val: boolean) => void;
  isMediaLibraryModalOpen: boolean;
  setIsMediaLibraryModalOpen: (val: boolean) => void;
  mediaSelectCallback: ((url: string) => void) | null;
  openMediaPicker: (callback: (url: string) => void) => void;
  
  // Pages & Nav
  updatePages: (pages: PageItem[]) => void;
  addPage: (page: Omit<PageItem, 'id' | 'order'>) => void;
  deletePage: (id: string) => void;
  updateNavigation: (nav: NavigationItem[]) => void;
  addNavigationItem: (item: Omit<NavigationItem, 'id' | 'order'>) => void;
  deleteNavigationItem: (id: string) => void;
  
  // Media Library
  mediaList: MediaItem[];
  uploadMedia: (file: { name: string; url: string; size: string; type: 'image' | 'document' | 'logo' }) => void;
  deleteMedia: (id: string) => void;
  
  // Admin Data & Actions
  allSchools: SchoolUser[];
  allWebsites: typeof MOCK_ALL_WEBSITES;
  subdomains: SubdomainItem[];
  templates: TemplateItem[];
  allTemplates: TemplateItem[];
  setTemplates: React.Dispatch<React.SetStateAction<TemplateItem[]>>;
  addTemplate: (tpl: Omit<TemplateItem, 'id'>) => void;
  updateTemplate: (id: string, updated: Partial<TemplateItem>) => void;
  deleteTemplate: (id: string) => void;
  switchSchoolTemplate: (templateId: string, options?: { applyDefaultTheme?: boolean }) => void;
  activityLogs: ActivityLogItem[];
  selectedTemplateForOnboarding: TemplateItem | null;
  setSelectedTemplateForOnboarding: (tpl: TemplateItem | null) => void;
  onboardingData: {
    templateId?: string;
    subdomain?: string;
    schoolName?: string;
    personInCharge?: string;
    email?: string;
    whatsapp?: string;
    logo?: string;
    description?: string;
    address?: string;
  };
  setOnboardingData: React.Dispatch<React.SetStateAction<any>>;
  completeOnboarding: () => void;
  
  // Admin Operations
  addSchool: (school: Partial<SchoolUser>) => void;
  updateSchoolStatus: (schoolId: string, status: 'active' | 'suspended') => void;
  toggleSchoolStatus: (schoolId: string) => void;
  deleteSchool: (schoolId: string) => void;
  toggleTemplateStatus: (templateId: string) => void;
  toggleSubdomainStatus: (subdomainId: string, status: 'active' | 'disabled') => void;
  
  // Toast notifications
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'> | string, type?: 'success' | 'info' | 'error' | 'warning') => void;
  removeToast: (id: string) => void;
  
  // Reset demo
  resetToInitialData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'edusite_demo_state_v1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Routing
  const [currentRoute, setCurrentRoute] = useState<string>(() => {
    if (typeof window !== 'undefined' && window.location.pathname && window.location.pathname !== '/') {
      return window.location.pathname;
    }
    return '/dashboard';
  });

  // Auth & Roles
  const [currentUserRole, setCurrentUserRole] = useState<UserRole>('school');
  const [currentSchool, setCurrentSchool] = useState<SchoolUser>(INITIAL_SCHOOL);

  // Website State
  const [website, setWebsite] = useState<WebsiteData>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error('Failed to parse local storage website state', e);
        }
      }
    }
    return INITIAL_WEBSITE;
  });

  // Editor Viewport & Selectors
  const [deviceViewport, setDeviceViewport] = useState<DeviceViewport>('desktop');
  const [selectedElement, setSelectedElement] = useState<SelectedEditorElement | null>(null);
  const [isPreviewMode, setIsPreviewMode] = useState<boolean>(false);
  const [editorSaveState, setEditorSaveState] = useState<'saved' | 'saving'>('saved');
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [isAddSectionModalOpen, setIsAddSectionModalOpen] = useState(false);
  const [isMediaLibraryModalOpen, setIsMediaLibraryModalOpen] = useState(false);
  const [mediaSelectCallback, setMediaSelectCallback] = useState<((url: string) => void) | null>(null);

  // Media
  const [mediaList, setMediaList] = useState<MediaItem[]>(MOCK_MEDIA_ITEMS);

  // Data Collections for Admin/School
  const [allSchools, setAllSchools] = useState<SchoolUser[]>(MOCK_ALL_SCHOOLS);
  const [allWebsites, setAllWebsites] = useState(MOCK_ALL_WEBSITES);
  const [subdomains, setSubdomains] = useState<SubdomainItem[]>(MOCK_SUBDOMAINS);
  const [templates, setTemplates] = useState<TemplateItem[]>(MOCK_TEMPLATES);
  const [activityLogs, setActivityLogs] = useState<ActivityLogItem[]>(MOCK_ACTIVITY_LOGS);

  // Onboarding
  const [selectedTemplateForOnboarding, setSelectedTemplateForOnboarding] = useState<TemplateItem | null>(MOCK_TEMPLATES[0]);
  const [onboardingData, setOnboardingData] = useState<any>({
    templateId: 'tpl-modern-school',
    subdomain: 'sobat',
    schoolName: 'SMK Sobat Teknologi',
    personInCharge: 'Ahmad Fauzi, S.Kom.',
    email: 'admin@smksobat.sch.id',
    whatsapp: '081234567890',
    logo: INITIAL_SCHOOL.logo,
    description: INITIAL_SCHOOL.description,
    address: INITIAL_SCHOOL.address,
  });

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (toast: any, optionalType?: any) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    if (typeof toast === 'string') {
      const type = (optionalType === 'error' || optionalType === 'warning' || optionalType === 'info' || optionalType === 'success') 
        ? optionalType 
        : 'success';
      setToasts((prev) => [...prev, { id, title: toast, type }]);
    } else if (toast && typeof toast === 'object') {
      setToasts((prev) => [...prev, { ...toast, id, type: toast.type || 'info', title: toast.title || 'Pemberitahuan' }]);
    }
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Sync route to browser URL history without reload
  const navigate = (route: string) => {
    setCurrentRoute(route);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', route);
    }
  };

  // Listen to popstate
  useEffect(() => {
    const handlePopState = () => {
      if (typeof window !== 'undefined') {
        setCurrentRoute(window.location.pathname || '/dashboard');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Autosave simulation to LocalStorage
  const triggerAutoSave = (newWebsite: WebsiteData) => {
    setEditorSaveState('saving');
    setTimeout(() => {
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newWebsite));
      } catch (e) {
        // ignore
      }
      setEditorSaveState('saved');
    }, 450);
  };

  const updateWebsite = (updated: Partial<WebsiteData>) => {
    setWebsite((prev) => {
      const now = new Date();
      const timeStr = `${now.getDate()} Agu 2026, ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      const next: WebsiteData = {
        ...prev,
        ...updated,
        status: prev.status === 'published' ? 'changed' : prev.status,
        lastUpdated: timeStr,
      };
      triggerAutoSave(next);
      return next;
    });
  };

  const updateSection = (sectionId: string, updatedFields: Partial<SectionItem>) => {
    setWebsite((prev) => {
      const newSections = prev.sections.map((sec) => {
        if (sec.id === sectionId) {
          return {
            ...sec,
            ...updatedFields,
            content: {
              ...sec.content,
              ...(updatedFields.content || {}),
            },
            settings: {
              ...sec.settings,
              ...(updatedFields.settings || {}),
            },
          };
        }
        return sec;
      });

      const now = new Date();
      const timeStr = `${now.getDate()} Agu 2026, ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      const next: WebsiteData = {
        ...prev,
        sections: newSections,
        status: prev.status === 'published' ? 'changed' : prev.status,
        lastUpdated: timeStr,
      };
      triggerAutoSave(next);
      return next;
    });
  };

  const reorderSections = (newSections: SectionItem[]) => {
    updateWebsite({ sections: newSections });
  };

  const addSection = (section: SectionItem, insertAtIndex?: number) => {
    setWebsite((prev) => {
      const list = [...prev.sections];
      if (typeof insertAtIndex === 'number' && insertAtIndex >= 0) {
        list.splice(insertAtIndex, 0, section);
      } else {
        // insert before footer if exists
        const footerIndex = list.findIndex((s) => s.type === 'footer');
        if (footerIndex !== -1) {
          list.splice(footerIndex, 0, section);
        } else {
          list.push(section);
        }
      }
      const now = new Date();
      const timeStr = `${now.getDate()} Agu 2026, ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      const next = {
        ...prev,
        sections: list,
        status: 'changed' as const,
        lastUpdated: timeStr,
      };
      triggerAutoSave(next);
      return next;
    });
    addToast({
      type: 'success',
      title: `Section Ditambahkan`,
      message: `Section ${section.title || section.type} berhasil disisipkan ke halaman.`,
    });
  };

  const removeSection = (sectionId: string) => {
    setWebsite((prev) => {
      const filtered = prev.sections.filter((s) => s.id !== sectionId);
      const next = { ...prev, sections: filtered, status: 'changed' as const };
      triggerAutoSave(next);
      return next;
    });
    if (selectedElement?.sectionId === sectionId) {
      setSelectedElement(null);
    }
    addToast({
      type: 'info',
      title: 'Section Dihapus',
      message: 'Section telah dihapus dari tata letak.',
    });
  };

  const duplicateSection = (sectionId: string) => {
    const target = website.sections.find((s) => s.id === sectionId);
    if (!target) return;
    const cloned: SectionItem = {
      ...JSON.parse(JSON.stringify(target)),
      id: `sec-${target.type}-${Date.now()}`,
      title: `${target.title} (Salinan)`,
    };
    const index = website.sections.findIndex((s) => s.id === sectionId);
    addSection(cloned, index + 1);
  };

  const moveSection = (sectionId: string, direction: 'up' | 'down') => {
    const index = website.sections.findIndex((s) => s.id === sectionId);
    if (index === -1) return;
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === website.sections.length - 1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const newSections = [...website.sections];
    const [moved] = newSections.splice(index, 1);
    newSections.splice(targetIndex, 0, moved);
    reorderSections(newSections);
  };

  const publishWebsite = () => {
    const now = new Date();
    const timeStr = `${now.getDate()} Agu 2026, ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    setWebsite((prev) => {
      const next = {
        ...prev,
        status: 'published' as const,
        lastPublished: timeStr,
        lastUpdated: timeStr,
      };
      triggerAutoSave(next);
      return next;
    });

    // Add activity log
    const newLog: ActivityLogItem = {
      id: `log-${Date.now()}`,
      actor: currentUserRole === 'admin' ? 'Super Admin' : currentSchool.personInCharge,
      actorEmail: currentUserRole === 'admin' ? 'admin@edusite.id' : currentSchool.email,
      role: currentUserRole,
      action: 'Mempublish pembaruan website sekolah',
      targetWebsite: `${website.schoolName} (${website.fullDomain})`,
      timestamp: timeStr,
      type: 'publish',
    };
    setActivityLogs((prev) => [newLog, ...prev]);

    addToast({
      type: 'success',
      title: 'Website Berhasil Dipublish! 🎉',
      message: `Website live di https://${website.fullDomain}`,
    });
  };

  const openMediaPicker = (callback: (url: string) => void) => {
    setMediaSelectCallback(() => callback);
    setIsMediaLibraryModalOpen(true);
  };

  // Navigation & Page management
  const updatePages = (pages: PageItem[]) => {
    updateWebsite({ pages });
  };

  const addPage = (page: Omit<PageItem, 'id' | 'order'>) => {
    const newPage: PageItem = {
      ...page,
      id: `page-${Date.now()}`,
      order: website.pages.length + 1,
    };
    updateWebsite({ pages: [...website.pages, newPage] });
    addToast({
      type: 'success',
      title: 'Halaman Dibuat',
      message: `Halaman "${newPage.name}" berhasil ditambahkan.`,
    });
  };

  const deletePage = (id: string) => {
    updateWebsite({ pages: website.pages.filter((p) => p.id !== id) });
    addToast({
      type: 'info',
      title: 'Halaman Dihapus',
      message: 'Halaman telah dihapus dari daftar.',
    });
  };

  const updateNavigation = (nav: NavigationItem[]) => {
    updateWebsite({ navigation: nav });
  };

  const addNavigationItem = (item: Omit<NavigationItem, 'id' | 'order'>) => {
    const newItem: NavigationItem = {
      ...item,
      id: `nav-${Date.now()}`,
      order: website.navigation.length + 1,
    };
    updateWebsite({ navigation: [...website.navigation, newItem] });
    addToast({
      type: 'success',
      title: 'Menu Ditambahkan',
      message: `Menu item "${newItem.label}" berhasil disimpan.`,
    });
  };

  const deleteNavigationItem = (id: string) => {
    updateWebsite({ navigation: website.navigation.filter((n) => n.id !== id) });
  };

  // Media
  const uploadMedia = (file: { name: string; url: string; size: string; type: 'image' | 'document' | 'logo' }) => {
    const newMedia: MediaItem = {
      id: `med-${Date.now()}`,
      name: file.name,
      url: file.url,
      size: file.size,
      mimeType: file.type === 'document' ? 'application/pdf' : 'image/jpeg',
      uploadedAt: 'Baru saja',
      category: file.type,
      dimensions: '1920x1080',
    };
    setMediaList((prev) => [newMedia, ...prev]);
    addToast({
      type: 'success',
      title: 'Media Terunggah',
      message: `${file.name} berhasil ditambahkan ke Media Library.`,
    });
  };

  const deleteMedia = (id: string) => {
    setMediaList((prev) => prev.filter((m) => m.id !== id));
    addToast({
      type: 'info',
      title: 'Media Dihapus',
      message: 'File media telah dihapus.',
    });
  };

  // Auth actions
  const switchRole = (role: UserRole) => {
    setCurrentUserRole(role);
    if (role === 'admin') {
      navigate('/admin');
      addToast({
        type: 'info',
        title: 'Beralih ke Super Admin',
        message: 'Anda sekarang mengakses Admin Portal.',
      });
    } else {
      navigate('/dashboard');
      addToast({
        type: 'info',
        title: 'Beralih ke User Sekolah',
        message: 'Anda sekarang mengakses Dashboard SMK Sobat Teknologi.',
      });
    }
  };

  const login = (email: string, role: UserRole = 'school') => {
    setCurrentUserRole(role);
    if (role === 'admin') {
      navigate('/admin');
    } else {
      navigate('/dashboard');
    }
    addToast({
      type: 'success',
      title: 'Login Berhasil',
      message: `Selamat datang kembali, ${role === 'admin' ? 'Super Admin' : 'SMK Sobat Teknologi'}!`,
    });
  };

  const logout = () => {
    navigate('/login');
    addToast({
      type: 'info',
      title: 'Logout Berhasil',
      message: 'Anda telah keluar dari sesi.',
    });
  };

  const registerSchool = (data: Partial<SchoolUser>) => {
    const newSchool: SchoolUser = {
      ...INITIAL_SCHOOL,
      ...data,
      id: `school-${Date.now()}`,
      createdAt: '14 Agu 2026',
      status: 'active',
    };
    setCurrentSchool(newSchool);
    setCurrentUserRole('school');
    setOnboardingData((prev: any) => ({
      ...prev,
      schoolName: data.name || 'SMK Baru Unggul',
      personInCharge: data.personInCharge || 'Penanggung Jawab',
      email: data.email || 'kontak@sekolah.sch.id',
      whatsapp: data.whatsapp || '081234567890',
    }));
    navigate('/onboarding');
  };

  const completeOnboarding = () => {
    const selectedTemplate = templates.find((t) => t.id === onboardingData.templateId) || templates[0];
    const sub = onboardingData.subdomain || 'sekolah-baru';
    const updatedWeb: WebsiteData = {
      ...INITIAL_WEBSITE,
      schoolName: onboardingData.schoolName || currentSchool.name,
      subdomain: sub,
      fullDomain: `${sub}.smktelkom.com`,
      templateId: selectedTemplate.id,
      templateName: selectedTemplate.name,
      status: 'published',
    };
    setWebsite(updatedWeb);
    triggerAutoSave(updatedWeb);
    
    // Add to subdomains list
    const newSub: SubdomainItem = {
      id: `sub-${Date.now()}`,
      subdomain: sub,
      fullDomain: `${sub}.smktelkom.com`,
      schoolId: currentSchool.id,
      schoolName: updatedWeb.schoolName,
      websiteId: updatedWeb.id,
      status: 'active',
      createdAt: '14 Agu 2026',
      sslActive: true,
    };
    setSubdomains((prev) => [newSub, ...prev]);

    navigate('/dashboard');
    addToast({
      type: 'success',
      title: 'Website Sekolah Berhasil Dibuat! 🎉',
      message: `Selamat datang di dashboard ${updatedWeb.schoolName}.`,
    });
  };

  // Admin management actions
  const addSchool = (school: Partial<SchoolUser>) => {
    const newSchool: SchoolUser = {
      ...INITIAL_SCHOOL,
      ...school,
      id: `school-${Date.now()}`,
      createdAt: '14 Agu 2026',
      status: school.status || 'active',
    };
    setAllSchools((prev) => [newSchool, ...prev]);
    addToast({
      type: 'success',
      title: 'Sekolah Ditambahkan',
      message: `Akun sekolah "${newSchool.name}" berhasil dibuat.`,
    });
  };

  const toggleSchoolStatus = (schoolId: string) => {
    setAllSchools((prev) =>
      prev.map((s) => {
        if (s.id === schoolId) {
          const nextStatus = s.status === 'active' ? 'suspended' : 'active';
          addToast({
            type: 'info',
            title: 'Status Akun Diperbarui',
            message: `Status sekolah ${s.name} diubah menjadi ${nextStatus}.`,
          });
          return { ...s, status: nextStatus };
        }
        return s;
      })
    );
  };

  const updateSchoolStatus = (schoolId: string, status: 'active' | 'suspended') => {
    setAllSchools((prev) =>
      prev.map((s) => (s.id === schoolId ? { ...s, status } : s))
    );
    addToast({
      type: 'info',
      title: 'Status Akun Diperbarui',
      message: `Status sekolah diubah menjadi ${status}.`,
    });
  };

  const deleteSchool = (schoolId: string) => {
    setAllSchools((prev) => prev.filter((s) => s.id !== schoolId));
    addToast({
      type: 'warning',
      title: 'Akun Sekolah Dihapus',
      message: 'Sekolah telah dihapus dari sistem.',
    });
  };

  const toggleTemplateStatus = (templateId: string) => {
    setTemplates((prev) =>
      prev.map((t) => (t.id === templateId ? { ...t, active: !t.active } : t))
    );
  };

  const addTemplate = (tpl: Omit<TemplateItem, 'id'>) => {
    const newTpl: TemplateItem = {
      ...tpl,
      id: `tpl-${Date.now()}`,
      userCount: 0,
      active: true,
    };
    setTemplates((prev) => [newTpl, ...prev]);
    addToast({
      type: 'success',
      title: 'Template Berhasil Dibuat',
      message: `Template "${newTpl.name}" siap digunakan oleh sekolah.`,
    });
  };

  const updateTemplate = (id: string, updated: Partial<TemplateItem>) => {
    setTemplates((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updated } : t))
    );
    addToast({
      type: 'success',
      title: 'Template Diperbarui',
      message: 'Perubahan template berhasil disimpan.',
    });
  };

  const deleteTemplate = (id: string) => {
    setTemplates((prev) => prev.filter((t) => t.id !== id));
    addToast({
      type: 'warning',
      title: 'Template Dihapus',
      message: 'Template telah dihapus dari katalog.',
    });
  };

  const switchSchoolTemplate = (templateId: string, options: { applyDefaultTheme?: boolean } = { applyDefaultTheme: true }) => {
    const tpl = templates.find((t) => t.id === templateId);
    if (!tpl) return;

    setWebsite((prev) => {
      const now = new Date();
      const timeStr = `${now.getDate()} Agu 2026, ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      const newTheme = options.applyDefaultTheme && tpl.colorPreview && tpl.colorPreview.length > 0 ? {
        ...prev.theme,
        primaryColor: tpl.colorPreview[0] || prev.theme.primaryColor,
        primaryDark: tpl.colorPreview[1] || prev.theme.primaryDark,
        accentColor: tpl.colorPreview[3] || tpl.colorPreview[2] || prev.theme.accentColor,
      } : prev.theme;

      const next: WebsiteData = {
        ...prev,
        templateId: tpl.id,
        templateName: tpl.name,
        theme: newTheme,
        status: prev.status === 'published' ? 'changed' : prev.status,
        lastUpdated: timeStr,
      };

      triggerAutoSave(next);
      return next;
    });

    // Add activity log
    const logItem: ActivityLogItem = {
      id: `log-${Date.now()}`,
      actor: currentSchool?.personInCharge || 'Admin Sekolah',
      actorEmail: currentSchool?.email || 'admin@sekolah.sch.id',
      role: currentUserRole,
      action: `Ganti Template ke "${tpl.name}"`,
      targetWebsite: currentSchool?.name || website.schoolName,
      timestamp: 'Baru saja',
      details: `Mengubah template website menjadi ${tpl.name}`,
      type: 'template',
    };
    setActivityLogs((prev) => [logItem, ...prev]);

    addToast({
      type: 'success',
      title: 'Template Berhasil Diterapkan! 🎨',
      message: `Website kini menggunakan tata letak "${tpl.name}".`,
    });
  };

  const toggleSubdomainStatus = (subdomainId: string, status: 'active' | 'disabled') => {
    setSubdomains((prev) =>
      prev.map((s) => (s.id === subdomainId ? { ...s, status } : s))
    );
  };

  const resetToInitialData = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    setWebsite(INITIAL_WEBSITE);
    setCurrentSchool(INITIAL_SCHOOL);
    setMediaList(MOCK_MEDIA_ITEMS);
    setAllSchools(MOCK_ALL_SCHOOLS);
    setAllWebsites(MOCK_ALL_WEBSITES);
    setSubdomains(MOCK_SUBDOMAINS);
    setTemplates(MOCK_TEMPLATES);
    setActivityLogs(MOCK_ACTIVITY_LOGS);
    addToast({
      type: 'info',
      title: 'Data Direset ke Awal',
      message: 'Semua konfigurasi demo dikembalikan ke default.',
    });
  };

  return (
    <AppContext.Provider
      value={{
        currentRoute,
        navigate,
        currentUserRole,
        currentSchool,
        setCurrentSchool,
        setCurrentUserRole,
        switchRole,
        login,
        logout,
        registerSchool,
        website,
        setWebsite,
        updateWebsite,
        updateSection,
        reorderSections,
        addSection,
        removeSection,
        duplicateSection,
        moveSection,
        deviceViewport,
        setDeviceViewport,
        selectedElement,
        setSelectedElement,
        isPreviewMode,
        setIsPreviewMode,
        editorSaveState,
        publishWebsite,
        isPublishModalOpen,
        setIsPublishModalOpen,
        isAddSectionModalOpen,
        setIsAddSectionModalOpen,
        isMediaLibraryModalOpen,
        setIsMediaLibraryModalOpen,
        mediaSelectCallback,
        openMediaPicker,
        updatePages,
        addPage,
        deletePage,
        updateNavigation,
        addNavigationItem,
        deleteNavigationItem,
        mediaList,
        uploadMedia,
        deleteMedia,
        allSchools,
        allWebsites,
        subdomains,
        templates,
        allTemplates: templates,
        setTemplates,
        addTemplate,
        updateTemplate,
        deleteTemplate,
        switchSchoolTemplate,
        activityLogs,
        selectedTemplateForOnboarding,
        setSelectedTemplateForOnboarding,
        onboardingData,
        setOnboardingData,
        completeOnboarding,
        addSchool,
        updateSchoolStatus,
        toggleSchoolStatus,
        deleteSchool,
        toggleTemplateStatus,
        toggleSubdomainStatus,
        toasts,
        addToast,
        removeToast,
        resetToInitialData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
