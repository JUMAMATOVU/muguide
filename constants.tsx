
import React from 'react';
import { 
  Home, ShoppingBag, MapPin, Newspaper, 
  Camera, User, Settings, Bell, Search,
  Info, LogIn, PlusCircle, Star, MessageCircle
} from 'lucide-react';
import { Business, NewsItem, PulseItem } from './types';

export const NAVIGATION_ITEMS = [
  { name: 'Home', icon: <Home size={20} />, path: 'home' },
  { name: 'Market', icon: <ShoppingBag size={20} />, path: 'market' },
  { name: 'Campus Map', icon: <MapPin size={20} />, path: 'map' },
  { name: 'News', icon: <Newspaper size={20} />, path: 'news' },
  { name: 'Campus Pulse', icon: <Camera size={20} />, path: 'pulse' },
  { name: 'Resources', icon: <Info size={20} />, path: 'resources' },
  { name: 'Notifications', icon: <Bell size={20} />, path: 'notifications' },
];

export const CATEGORIES = [
  'All', 'Food', 'Stationery', 'Electronics', 'Fashion', 'Services', 'Books'
];

export const MOCK_BUSINESSES: Business[] = [
  {
    id: '1',
    ownerId: 'u1',
    businessName: "Musa's Tech Hub",
    description: "Quality laptop repairs and phone screen replacements at affordable prices. We specialize in MacBooks and high-end gaming rigs. Student discounts available!",
    category: 'Electronics',
    locationText: 'Near Main Gate',
    whatsappNumber: '+256700000000',
    images: [
      'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?q=80&w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=1000&auto=format&fit=crop'
    ],
    isApproved: true,
    rating: 4.8,
    reviewCount: 12,
    views: 145,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 7
  },
  {
    id: '2',
    ownerId: 'u2',
    businessName: "Campus Bites",
    description: "Freshly made snacks, Rolex, and lunch options for busy students. Fast delivery within campus halls. Try our special Chicken Rolex!",
    category: 'Food',
    locationText: 'Hall C Canteen',
    whatsappNumber: '+256711111111',
    images: [
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=1000&auto=format&fit=crop'
    ],
    isApproved: true,
    rating: 4.2,
    reviewCount: 45,
    views: 890,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 3
  },
  {
    id: '3',
    ownerId: 'u3',
    businessName: "Print Masters",
    description: "Bulk printing, binding, and stationery supplies. Best rates for thesis and dissertation binding. Open late during exam weeks.",
    category: 'Stationery',
    locationText: 'Library Basement',
    whatsappNumber: '+256722222222',
    images: [
      'https://images.unsplash.com/photo-1589330694653-ded6df03f754?q=80&w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1544650039-2287f32997c7?q=80&w=1000&auto=format&fit=crop'
    ],
    isApproved: true,
    rating: 4.9,
    reviewCount: 88,
    views: 1200,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 10
  },
  {
    id: '4',
    ownerId: 'u4',
    businessName: "Retro Fits",
    description: "Curated vintage clothing and accessories. Stay unique with our collection of 90s street wear and classic denim.",
    category: 'Fashion',
    locationText: 'The Arcades, Shop 12',
    whatsappNumber: '+256733333333',
    images: [
      'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1520006403991-3c9fbae95741?q=80&w=1000&auto=format&fit=crop'
    ],
    isApproved: true,
    rating: 4.5,
    reviewCount: 22,
    views: 650,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 5
  },
  {
    id: '5',
    ownerId: 'u5',
    businessName: "Clean Cycles",
    description: "Professional laundry services with free pickup and delivery from any campus hall. We handle delicate fabrics and heavy bedding.",
    category: 'Services',
    locationText: 'Commercial Area',
    whatsappNumber: '+256744444444',
    images: [
      'https://images.unsplash.com/photo-1545173168-9f1947eeba01?q=80&w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1521656693064-15921adad33c?q=80&w=1000&auto=format&fit=crop'
    ],
    isApproved: true,
    rating: 4.7,
    reviewCount: 31,
    views: 430,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 2
  },
  {
    id: '6',
    ownerId: 'u6',
    businessName: "Bookworm Haven",
    description: "New and used textbooks for all colleges. We also trade books! Find your course materials at a fraction of the original cost.",
    category: 'Books',
    locationText: 'Guild Canteen Area',
    whatsappNumber: '+256755555555',
    images: [
      'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?q=80&w=1000&auto=format&fit=crop'
    ],
    isApproved: true,
    rating: 4.6,
    reviewCount: 15,
    views: 290,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 12
  }
];

export const MOCK_NEWS: NewsItem[] = [
  {
    id: 'n1',
    title: "New Digital Library Annex Officially Opens",
    content: "The University has unveiled its state-of-the-art digital library annex, featuring 500 new workstations and high-speed fiber connectivity. The facility will be open 24/7 during the exam period to accommodate students' needs for quiet study spaces and digital research tools.",
    authorId: 'admin',
    authorName: 'Campus Admin',
    images: ['https://images.unsplash.com/photo-1541339907198-e08756ebafe3?q=80&w=1000&auto=format&fit=crop'],
    isApproved: true,
    views: 1540,
    createdAt: Date.now() - 1000 * 60 * 60 * 2
  },
  {
    id: 'n2',
    title: "University Sports Team Qualifies for Regionals",
    content: "After a thrilling victory against the rivals yesterday, our university football team has officially qualified for the regional championships. The final score was 2-1, with a last-minute goal from the team captain. Support the team as they prepare for the next round in two weeks!",
    authorId: 'admin',
    authorName: 'Sports Bureau',
    images: ['https://images.unsplash.com/photo-1517466787929-bc90951d0974?q=80&w=1000&auto=format&fit=crop'],
    isApproved: true,
    views: 890,
    createdAt: Date.now() - 1000 * 60 * 60 * 24
  },
  {
    id: 'n3',
    title: "Sustainable Campus Initiative Launches",
    content: "The Green University Project has launched today, aiming to reduce campus plastic waste by 60% by the end of the year. New recycling bins have been placed around all major halls and colleges, and a rewards system for eco-friendly students is being introduced.",
    authorId: 'admin',
    authorName: 'Eco Team',
    images: ['https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=1000&auto=format&fit=crop'],
    isApproved: true,
    views: 450,
    createdAt: Date.now() - 1000 * 60 * 60 * 48
  },
  {
    id: 'n4',
    title: "Guild Presidential Elections Set for Next Month",
    content: "The Electoral Commission has announced that the guild presidential elections will take place on the 15th of next month. All aspiring candidates are required to submit their credentials by Friday this week. Stay tuned for the official debate schedule.",
    authorId: 'admin',
    authorName: 'Electoral Board',
    images: ['https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?q=80&w=1000&auto=format&fit=crop'],
    isApproved: true,
    views: 3100,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 3
  },
  {
    id: 'n5',
    title: "New Health Center Wing Nears Completion",
    content: "The expansion of the University Health Center is 90% complete. The new wing will house a specialized dental clinic and a larger counseling department to support student mental health and wellness. Expected commissioning is early next semester.",
    authorId: 'admin',
    authorName: 'Medical Services',
    images: ['https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=1000&auto=format&fit=crop'],
    isApproved: true,
    views: 670,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 5
  }
];

const getFutureDate = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = d.getDate();
  const dayStr = String(day).padStart(2, '0');
  return `${y}${m}${dayStr}T100000Z`;
};

export const MOCK_PULSE: PulseItem[] = [
  {
    id: 'p1',
    type: 'event',
    title: "Annual Campus Career Fair 2024",
    description: "Meet top employers from across the country. Over 50 companies will be present for networking and recruitment. Bring your CV and dress professionally!",
    eventDate: getFutureDate(5),
    images: ['https://images.unsplash.com/photo-1540575861501-7ad05823c951?q=80&w=1000&auto=format&fit=crop'],
    authorId: 'u1',
    authorName: 'Careers Office',
    isApproved: true,
    views: 2300,
    createdAt: Date.now() - 1000 * 60 * 60 * 24
  },
  {
    id: 'p2',
    type: 'event',
    title: "Campus Hackathon: Code for Change",
    description: "A 48-hour coding marathon to solve local community challenges. Prizes up to $5000 for winning teams. Pizza and drinks provided!",
    eventDate: getFutureDate(0), 
    images: ['https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=1000&auto=format&fit=crop'],
    authorId: 'u2',
    authorName: 'Tech Society',
    isApproved: true,
    views: 1100,
    createdAt: Date.now() - 1000 * 60 * 60 * 12
  },
  {
    id: 'p3',
    type: 'photo',
    title: "Morning Vibes at the Main Square",
    description: "Nothing beats the peaceful atmosphere of the campus at 7 AM before the rush begins. Good luck to everyone with their papers today! #CampusLife #Peace",
    images: ['https://images.unsplash.com/photo-1523050335456-adabc08b97e4?q=80&w=1000&auto=format&fit=crop'],
    authorId: 'u3',
    authorName: 'Sarah M.',
    isApproved: true,
    views: 560,
    createdAt: Date.now() - 1000 * 60 * 60 * 5
  },
  {
    id: 'p4',
    type: 'photo',
    title: "Finally Graduated! 🎓",
    description: "Four years of hard work, late nights, and amazing memories. Thank you to my professors and friends who made this possible. Next chapter, here I come!",
    images: ['https://images.unsplash.com/photo-1523580494863-6f3031224c94?q=80&w=1000&auto=format&fit=crop'],
    authorId: 'u4',
    authorName: 'John Doe',
    isApproved: true,
    views: 3200,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 5
  },
  {
    id: 'p5',
    type: 'event',
    title: "Outdoor Movie Night: The Great Lawn",
    description: "Join us for a screening of the latest blockbuster under the stars. Free popcorn for the first 100 students. Bring your blankets!",
    eventDate: getFutureDate(2),
    images: ['https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?q=80&w=1000&auto=format&fit=crop'],
    authorId: 'u5',
    authorName: 'Entertainment Guild',
    isApproved: true,
    views: 1800,
    createdAt: Date.now() - 1000 * 60 * 60 * 8
  },
  {
    id: 'p6',
    type: 'photo',
    title: "Sunset over the Ivory Tower",
    description: "Captured this beautiful moment while leaving late lab sessions. Campus truly is beautiful at dusk. 😍 #UniLife #Sunset",
    images: ['https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=1000&auto=format&fit=crop'],
    authorId: 'u6',
    authorName: 'Photography Club',
    isApproved: true,
    views: 4200,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 2
  }
];

export const MOCK_BUILDINGS = [
  {
    id: 'b1',
    buildingName: 'Main Administration Block',
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=1000&auto=format&fit=crop',
    googleMapsLink: 'https://maps.google.com',
    addedBy: 'admin',
    createdAt: Date.now()
  },
  {
    id: 'b2',
    buildingName: 'College of Computing',
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1000&auto=format&fit=crop',
    googleMapsLink: 'https://maps.google.com',
    addedBy: 'admin',
    createdAt: Date.now()
  },
  {
    id: 'b3',
    buildingName: 'The Main Library',
    image: 'https://images.unsplash.com/photo-1568667256549-094345857637?q=80&w=1000&auto=format&fit=crop',
    googleMapsLink: 'https://maps.google.com',
    addedBy: 'admin',
    createdAt: Date.now()
  },
  {
    id: 'b4',
    buildingName: 'Student Guild Hall',
    image: 'https://images.unsplash.com/photo-1525921429624-18159bcbad16?q=80&w=1000&auto=format&fit=crop',
    googleMapsLink: 'https://maps.google.com',
    addedBy: 'admin',
    createdAt: Date.now()
  }
];
