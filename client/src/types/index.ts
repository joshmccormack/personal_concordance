// Type definitions for the Personal Concordance application

// User types
export interface User {
  _id: string;
  username: string;
  email: string;
  name?: string;
  bio?: string;
  profilePicture?: string;
  createdAt?: string;
  updatedAt?: string;
  privacySettings?: {
    sharePassages: boolean;
    shareTopics: boolean;
    shareProfile: boolean;
  };
  notificationSettings?: {
    emailNotifications: boolean;
    passageShared: boolean;
    topicCopied: boolean;
  };
}

// Auth types
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  emailOrUsername: string;
  password: string;
}

export interface RegisterData extends LoginCredentials {
  username: string;
  email: string;
  name?: string;
}

// Passage types
export interface Passage {
  _id: string;
  reference: string;
  text: string;
  version: string;
  language: string;
  book: string;
  chapter: number;
  verseStart: number;
  verseEnd?: number;
  createdBy: User | string;
  createdAt?: string;
  updatedAt?: string;
  isPublic: boolean;
  notes?: string;
  highlights?: Array<{
    text: string;
    color: string;
    createdAt?: string;
  }>;
  tags?: string[];
  attribution?: {
    originalUser?: User | string;
    copiedFrom?: User | string;
    attributionNotes?: string;
  };
}

export interface UserPassage extends Passage {
  savedByUser: boolean;
  userTopics: Topic[];
  userNotes?: string;
  isFavorite?: boolean;
}

// Topic types
export interface Topic {
  _id: string;
  name: string;
  description?: string;
  createdBy: User | string;
  createdAt?: string;
  updatedAt?: string;
  isPublic: boolean;
  parentTopic?: Topic | string;
  color?: string;
  icon?: string;
  passages?: Passage[] | string[];
  sharedWith?: Array<{
    user: User | string;
    permission: 'view' | 'edit';
    addedAt?: string;
  }>;
  attribution?: {
    originalUser?: User | string;
    copiedFrom?: User | string;
    attributionNotes?: string;
    copiedAt?: string;
  };
  sharedWithUser?: boolean;
  permission?: 'view' | 'edit';
}

// Search types
export interface SearchResults<T> {
  results: T[];
  total: number;
  page: number;
  totalPages: number;
}

export interface PassageSearchResult extends Passage {
  savedByUser: boolean;
  userTopics: Topic[];
  userNotes?: string;
}

export interface TopicSearchResult extends Topic {
  sharedWithUser?: boolean;
  permission?: 'view' | 'edit';
}

export interface UserSearchResult extends User {}

// Upload types
export interface UploadResponse {
  message: string;
  count: number;
  passages: Array<{
    id: string;
    reference: string;
    text: string;
    version: string;
    language: string;
  }>;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Notification types
export interface Notification {
  _id: string;
  user: User | string;
  type: 'passage_shared' | 'topic_copied' | 'new_follower' | 'mention';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  referenceId?: string; // ID of the related resource
  referenceType?: string; // Type of the related resource
}

// Dashboard types
export interface DashboardStats {
  totalPassages: number;
  totalTopics: number;
  totalSharedPassages: number;
  recentActivity: Array<{
    type: string;
    item: Passage | Topic;
    date: string;
  }>;
}

// Export all types for use throughout the application
declare global {
  interface Window {
    __REDUX_DEVTOOLS_EXTENSION_COMPOSE__?: any;
  }
}