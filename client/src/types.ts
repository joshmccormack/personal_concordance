export interface User {
  id: string;
  username: string;
  email: string;
  name?: string;
  bio?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Passage {
  id: string;
  reference: string;
  text: string;
  version: string;
  language: string;
  createdAt: string;
  updatedAt: string;
}

export interface Topic {
  id: string;
  name: string;
  description?: string;
  userId: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserPassage {
  id: string;
  userId: string;
  passageId: string;
  notes?: string;
  highlightColor?: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PassageTopic {
  id: string;
  passageId: string;
  topicId: string;
  userId: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'follow' | 'like' | 'comment' | 'share' | 'system';
  message: string;
  isRead: boolean;
  createdAt: string;
  referenceId?: string;
  referenceType?: string;
}

export interface SearchResult {
  passage: Passage;
  topics: Topic[];
  userPassages: UserPassage[];
}

export interface UserProfile {
  user: User;
  passageCount: number;
  topicCount: number;
  followerCount: number;
  followingCount: number;
}

export interface DashboardStats {
  totalPassages: number;
  totalTopics: number;
  recentActivity: any[];
  popularTopics: Topic[];
}