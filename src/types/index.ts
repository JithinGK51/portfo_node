// User types
export interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'user';
  lastLogin?: string;
  createdAt: string;
}

// Project types
export interface Project {
  _id: string;
  title: string;
  description: string;
  shortDescription: string;
  images: ProjectImage[];
  technologies: string[];
  tags: string[];
  links: ProjectLinks;
  features: string[];
  category: 'web' | 'mobile' | 'desktop' | 'game' | 'other';
  status: 'completed' | 'in-progress' | 'planned';
  featured: boolean;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectImage {
  url: string;
  alt: string;
  isMain: boolean;
}

export interface ProjectLinks {
  live?: string;
  github?: string;
  demo?: string;
}

// Contact types
export interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  inquiryType: 'general' | 'freelance' | 'collaboration' | 'job' | 'other';
  status: 'new' | 'read' | 'replied' | 'archived';
  priority: 'low' | 'medium' | 'high';
  isSpam: boolean;
  spamScore: number;
  createdAt: string;
}

// Cursor configuration types
export interface CursorConfig {
  _id: string;
  name: string;
  type: 'circle' | 'glow' | '3d' | 'trail' | 'custom';
  settings: CursorSettings;
  accessibility: CursorAccessibility;
  isDefault: boolean;
  isActive: boolean;
  createdBy?: User;
  createdAt: string;
  updatedAt: string;
}

export interface CursorSettings {
  size: number;
  color: {
    light: string;
    dark: string;
  };
  speed: number;
  trail?: {
    length: number;
    fade: number;
  };
  glow?: {
    intensity: number;
    blur: number;
  };
  custom?: {
    svg?: string;
    model?: {
      url: string;
      scale: number;
    };
  };
}

export interface CursorAccessibility {
  reducedMotion: boolean;
  highContrast: boolean;
  largeSize: boolean;
}

// Resume types
export interface Resume {
  _id: string;
  filename: string;
  originalName: string;
  path: string;
  size: number;
  mimeType: string;
  version: string;
  isActive: boolean;
  downloadCount: number;
  lastDownloaded?: string;
  uploadedBy: User;
  createdAt: string;
}

// API Response types
export interface ApiResponse<T = any> {
  message: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    current: number;
    pages: number;
    total: number;
  };
}

// Form types
export interface ContactFormData {
  name: string;
  email: string;
  subject?: string;
  message: string;
  inquiryType: 'general' | 'freelance' | 'collaboration' | 'job' | 'other';
}

export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

// Theme types
export type Theme = 'light' | 'dark' | 'system';

// Animation types
export interface AnimationConfig {
  duration: number;
  delay?: number;
  ease?: string;
}

// Filter types
export interface ProjectFilters {
  category?: string;
  tags?: string[];
  featured?: boolean;
  status?: string;
  search?: string;
}

export interface ContactFilters {
  status?: string;
  priority?: string;
  inquiryType?: string;
  isSpam?: boolean;
  search?: string;
}

// Admin dashboard types
export interface DashboardStats {
  overview: {
    totalUsers: number;
    totalProjects: number;
    totalContacts: number;
    totalCursors: number;
    monthlyContacts: number;
    monthlyProjects: number;
  };
  recent: {
    contacts: ContactMessage[];
    projects: Project[];
  };
}

// File upload types
export interface UploadedFile {
  filename: string;
  originalName: string;
  path: string;
  size: number;
  mimeType: string;
}

// Error types
export interface ApiError {
  message: string;
  errors?: Array<{
    field: string;
    message: string;
  }>;
}
