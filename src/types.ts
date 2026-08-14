export type UserRole = 'school' | 'admin';

export type WebsiteStatus = 'published' | 'draft' | 'changed';

export type AccountStatus = 'active' | 'suspended' | 'pending';

export type SubdomainStatus = 'active' | 'pending' | 'disabled';

export type DeviceViewport = 'desktop' | 'tablet' | 'mobile';

export interface SchoolUser {
  id: string;
  name: string;
  principalName: string;
  personInCharge: string;
  email: string;
  phone: string;
  whatsapp: string;
  instagram?: string;
  youtube?: string;
  logo: string;
  description: string;
  address: string;
  city: string;
  province: string;
  npsn?: string;
  accreditation?: string;
  createdAt: string;
  status: AccountStatus;
}

export interface NavigationItem {
  id: string;
  label: string;
  url: string;
  target: '_self' | '_blank';
  order: number;
  isSystem?: boolean;
}

export interface PageItem {
  id: string;
  name: string;
  slug: string;
  status: 'published' | 'draft';
  lastUpdated: string;
  isHome: boolean;
  order: number;
}

export type SectionType =
  | 'hero'
  | 'about'
  | 'statistics'
  | 'programs'
  | 'teachers'
  | 'news'
  | 'gallery'
  | 'testimonials'
  | 'cta'
  | 'contact'
  | 'footer';

export interface SectionElementContent {
  [key: string]: any;
}

export interface SectionItem {
  id: string;
  type: SectionType;
  title: string;
  subtitle?: string;
  content: SectionElementContent;
  settings: {
    bgStyle: 'white' | 'muted' | 'brand' | 'dark' | 'gradient';
    paddingY: 'sm' | 'md' | 'lg';
    alignment: 'left' | 'center' | 'right';
    showSubtitle?: boolean;
    showBadge?: boolean;
    badgeText?: string;
    variant?: string;
  };
  hidden?: boolean;
}

export interface ThemeConfig {
  primaryColor: string;
  primaryDark: string;
  accentColor: string;
  fontFamily: string;
  borderRadius: 'sm' | 'md' | 'lg' | 'full';
  colorMode: 'light' | 'dark';
}

export interface WebsiteData {
  id: string;
  schoolId: string;
  schoolName: string;
  subdomain: string;
  fullDomain: string;
  templateId: string;
  templateName: string;
  status: WebsiteStatus;
  lastUpdated: string;
  lastPublished: string;
  theme: ThemeConfig;
  navigation: NavigationItem[];
  pages: PageItem[];
  sections: SectionItem[];
  seo: {
    title: string;
    description: string;
    keywords: string;
    ogImage: string;
  };
}

export interface TemplateItem {
  id: string;
  name: string;
  category: 'Modern' | 'Academic' | 'Creative' | 'Minimal' | 'Vocational';
  thumbnail: string;
  description: string;
  previewUrl?: string;
  userCount: number;
  active: boolean;
  features: string[];
  colorPreview: string[];
  tags?: string[];
  defaultSections?: any[];
}

export interface MediaItem {
  id: string;
  name: string;
  url: string;
  size: string;
  mimeType: string;
  uploadedAt: string;
  dimensions?: string;
  category: 'image' | 'document' | 'logo';
}

export interface SubdomainItem {
  id: string;
  subdomain: string;
  fullDomain: string;
  schoolId: string;
  schoolName: string;
  websiteId: string;
  status: SubdomainStatus;
  createdAt: string;
  sslActive: boolean;
}

export interface ActivityLogItem {
  id: string;
  actor: string;
  actorEmail: string;
  role: UserRole;
  action: string;
  targetWebsite: string;
  timestamp: string;
  details?: string;
  type: 'edit' | 'publish' | 'user' | 'subdomain' | 'template' | 'media';
}

export interface ProgramItem {
  id: string;
  name: string;
  code: string;
  description: string;
  icon: string;
  image: string;
  studentsCount: number;
}

export interface TeacherItem {
  id: string;
  name: string;
  role: string;
  subject: string;
  image: string;
  education: string;
}

export interface NewsItem {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  date: string;
  author: string;
  image: string;
  status: 'published' | 'draft';
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  image: string;
  date: string;
}

export interface SelectedEditorElement {
  type: 'section' | 'text' | 'image' | 'button' | 'card';
  sectionId: string;
  elementKey?: string;
  subIndex?: number;
  value?: any;
}
