export interface User {
  id: string;
  name: string;
  age?: number;
  distance?: number; // in km
  location: string;
  bio?: string;
  sports: string[];
  skillLevel?: 'Beginner' | 'Intermediate' | 'Advanced';
  imageUrl?: string;
  buddyPoints?: number;
  email?: string;
  createdAt?: string;
}

export interface Match {
  id: string;
  user: User;
  matchedAt: Date;
}