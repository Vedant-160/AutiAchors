export type UserRole = 'parent' | 'teacher' | 'therapist';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface Child {
  id?: string;
  parentId: string;
  name: string;
  age: number;
  interests?: string;
  behaviorPatterns?: string;
  goals?: string[];
  photoUrl?: string;
  teacherIds?: string[];
  therapistIds?: string[];
}

export interface Screening {
  id?: string;
  childId: string;
  userId: string;
  date: string;
  answers: Record<string, number>;
  score: number;
  preliminaryReport: string;
}

export interface TherapyStep {
  id: string;
  title: string;
  description: string;
  isCompleted: boolean;
  type?: 'speech' | 'behavior' | 'social';
  activityId?: string;
}

export interface Activity {
  id: string;
  module: 'speech' | 'behavior' | 'social';
  title: string;
  description: string;
  objective: string;
  skills: string[];
}

export interface UserTask {
  id?: string;
  userId: string;
  title: string;
  description: string;
  isCompleted: boolean;
  points: number;
  category: 'daily' | 'therapy' | 'social';
  createdAt: string;
}

export interface Achievement {
  id?: string;
  userId: string;
  title: string;
  icon: string;
  unlockedAt: string;
  description: string;
}

export interface UserStats {
  userId: string;
  points: number;
  level: number;
  badges: string[];
}

export interface TherapyPlan {
  id?: string;
  childId: string;
  type: 'speech' | 'behavior' | 'sensory' | 'occupational';
  steps: TherapyStep[];
  status: string;
  assignedBy: string;
}

export interface Progress {
  id?: string;
  childId: string;
  date: string;
  milestone: string;
  notes?: string;
  feedback?: string;
}

export interface CommunityPost {
  id?: string;
  authorId: string;
  authorName: string;
  title: string;
  content: string;
  type: 'blog' | 'forum';
  createdAt: string;
  likes: number;
}

export interface AppNotification {
  id?: string;
  userId: string;
  message: string;
  type: string;
  date: string;
  isRead: boolean;
}
