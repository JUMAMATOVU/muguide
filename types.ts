
export enum UserRole {
  USER = 'user',
  ADMIN = 'admin'
}

export type Gender = 'male' | 'female';

export interface User {
  uid: string;
  fullName: string;
  email: string;
  role: UserRole;
  gender: Gender;
  course?: string;
  yearOfCourse?: string;
  profilePhoto?: string;
  isDeactivated?: boolean;
  createdAt: number;
}

export interface Review {
  id: string;
  businessId: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  rating: number;
  comment: string;
  createdAt: number;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  text: string;
  createdAt: number;
  parentId?: string; // For replies
}

export interface Activity {
  id: string;
  type: 'post' | 'comment' | 'like';
  itemType: 'business' | 'news' | 'pulse';
  itemId: string;
  title: string;
  createdAt: number;
}

export interface Business {
  id: string;
  ownerId: string;
  ownerName?: string;
  ownerPhoto?: string;
  businessName: string;
  description: string;
  category: string;
  locationText: string;
  whatsappNumber: string;
  images: string[];
  isApproved: boolean;
  isDeclined?: boolean;
  rating: number;
  reviewCount: number;
  views: number;
  viewedBy?: string[];
  createdAt: number;
}

export interface NewsItem {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  authorPhoto?: string;
  images: string[];
  isApproved: boolean;
  isDeclined?: boolean;
  views: number;
  viewedBy?: string[];
  createdAt: number;
}

export interface PulseItem {
  id: string;
  type: 'event' | 'photo';
  title: string;
  description: string;
  eventDate?: string;
  images: string[];
  authorId: string;
  authorName: string;
  authorPhoto?: string;
  isApproved: boolean;
  isDeclined?: boolean;
  views: number;
  viewedBy?: string[];
  createdAt: number;
}

export interface CampusResource {
  id: string;
  title: string;
  description: string;
  whatsapp?: string;
  phone?: string;
  createdAt: number;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: number;
}

export interface NotificationPreferences {
  listings: boolean;
  news: boolean;
  events: boolean;
  admin: boolean;
  browserNotifications: boolean;
}
