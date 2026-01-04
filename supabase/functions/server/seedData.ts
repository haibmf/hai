import * as kv from "./kv_store.tsx";

export async function seedMockUsers() {
  // Check if we already have seeded data
  const existingUsers = await kv.getByPrefix('user:seed');
  if (existingUsers.length > 0) {
    console.log('Seed data already exists, skipping...');
    return;
  }

  const mockUsers = [
    {
      id: 'seed-user-1',
      email: 'max@example.com',
      name: 'Max',
      age: 28,
      location: 'Mühlheim am Main',
      bio: 'Love playing tennis on weekends! Looking for a regular partner to improve my game 🎾',
      sports: ['Tennis', 'Running'],
      skillLevel: 'Intermediate',
      imageUrl: 'https://images.unsplash.com/photo-1728723557302-00da31aef888?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0ZW5uaXMlMjBwbGF5ZXIlMjBzcG9ydHxlbnwxfHx8fDE3NjczODk4NjF8MA&ixlib=rb-4.1.0&q=80&w=1080',
      buddyPoints: 450,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'seed-user-2',
      email: 'sarah@example.com',
      name: 'Sarah',
      age: 25,
      location: 'Offenbach',
      bio: 'Running enthusiast 🏃‍♀️ Training for my first marathon. Would love a running buddy!',
      sports: ['Running', 'Yoga'],
      skillLevel: 'Advanced',
      imageUrl: 'https://images.unsplash.com/photo-1695918428487-7934244c19ac?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxydW5uaW5nJTIwYXRobGV0ZXxlbnwxfHx8fDE3NjczMzg3MDF8MA&ixlib=rb-4.1.0&q=80&w=1080',
      buddyPoints: 620,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'seed-user-3',
      email: 'leon@example.com',
      name: 'Leon',
      age: 32,
      location: 'Mühlheim am Main',
      bio: 'Basketball fanatic! Play pickup games every Tuesday. Join us? 🏀',
      sports: ['Basketball', 'Gym'],
      skillLevel: 'Advanced',
      imageUrl: 'https://images.unsplash.com/photo-1585071258252-369a36d89e30?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYXNrZXRiYWxsJTIwcGxheWVyfGVufDF8fHx8MTc2NzM4OTg2MXww&ixlib=rb-4.1.0&q=80&w=1080',
      buddyPoints: 780,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'seed-user-4',
      email: 'julia@example.com',
      name: 'Julia',
      age: 29,
      location: 'Hanau',
      bio: 'Cyclist looking for weekend ride partners. Love exploring new routes! 🚴‍♀️',
      sports: ['Cycling', 'Swimming'],
      skillLevel: 'Intermediate',
      imageUrl: 'https://images.unsplash.com/photo-1631090626454-a0d8c2d02ee7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjeWNsaXN0JTIwYmlrZXxlbnwxfHx8fDE3NjczODk4NjJ8MA&ixlib=rb-4.1.0&q=80&w=1080',
      buddyPoints: 340,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'seed-user-5',
      email: 'tom@example.com',
      name: 'Tom',
      age: 26,
      location: 'Mühlheim am Main',
      bio: 'Gym rat 💪 Always looking for a workout partner to stay motivated!',
      sports: ['Gym', 'Boxing'],
      skillLevel: 'Intermediate',
      imageUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxneW0lMjBmaXRuZXNzfGVufDF8fHx8MTc2NzM3NTkyOHww&ixlib=rb-4.1.0&q=80&w=1080',
      buddyPoints: 520,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'seed-user-6',
      email: 'anna@example.com',
      name: 'Anna',
      age: 30,
      location: 'Offenbach',
      bio: 'Yoga teacher seeking partners for outdoor sessions. Namaste 🧘‍♀️',
      sports: ['Yoga', 'Pilates'],
      skillLevel: 'Advanced',
      imageUrl: 'https://images.unsplash.com/photo-1608405059861-b21a68ae76a2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b2dhJTIwb3V0ZG9vcnxlbnwxfHx8fDE3NjczODk4NjN8MA&ixlib=rb-4.1.0&q=80&w=1080',
      buddyPoints: 890,
      createdAt: new Date().toISOString(),
    },
  ];

  // Store seed users
  for (const user of mockUsers) {
    await kv.set(`user:${user.id}`, user);
  }

  console.log('Successfully seeded mock users');
}
