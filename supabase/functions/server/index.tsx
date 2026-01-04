import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "jsr:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";
import { seedMockUsers } from "./seedData.ts";
const app = new Hono();

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

// Seed mock users on server startup
seedMockUsers().catch(err => console.error('Failed to seed data:', err));

// Create profile pictures bucket on startup
const initStorage = async () => {
  try {
    const bucketName = 'make-f25f69ec-profile-pics';
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === bucketName);
    if (!bucketExists) {
      await supabase.storage.createBucket(bucketName, { public: true });
      console.log('Created profile pictures bucket');
    }
  } catch (error) {
    console.error('Failed to initialize storage:', error);
  }
};
initStorage();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-f25f69ec/health", (c) => {
  return c.json({ status: "ok" });
});

// ==================== AUTH ROUTES ====================

// Sign up new user
app.post("/make-server-f25f69ec/auth/signup", async (c) => {
  try {
    const { email, password, name, location, sports, skillLevel } = await c.req.json();

    // Create user in Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true,
    });

    if (error) {
      console.log(`Auth error during signup: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    // Create user profile in KV store
    const userId = data.user.id;
    await kv.set(`user:${userId}`, {
      id: userId,
      email,
      name,
      location,
      sports: sports || [],
      skillLevel: skillLevel || 'Intermediate',
      buddyPoints: 100, // Starting bonus points
      imageUrl: null, // Will be set when user uploads picture
      profileComplete: false, // Track if profile picture is uploaded
      createdAt: new Date().toISOString(),
    });

    return c.json({ success: true, userId });
  } catch (error) {
    console.log(`Server error during signup: ${error}`);
    return c.json({ error: 'Signup failed' }, 500);
  }
});

// Sign in user
app.post("/make-server-f25f69ec/auth/signin", async (c) => {
  try {
    const { email, password } = await c.req.json();
    console.log(`Signin attempt for: ${email}`);

    const userClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    );

    const { data, error } = await userClient.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.log(`Auth error during signin: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    console.log(`Signin successful for user: ${data.user.id}`);
    console.log(`Access token created (first 30 chars): ${data.session.access_token.substring(0, 30)}...`);

    return c.json({
      accessToken: data.session.access_token,
      userId: data.user.id,
    });
  } catch (error) {
    console.log(`Server error during signin: ${error}`);
    return c.json({ error: 'Signin failed' }, 500);
  }
});

// ==================== USER PROFILE ROUTES ====================

// Get current user profile
app.get("/make-server-f25f69ec/profile", async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    console.log('===== PROFILE REQUEST =====');
    console.log('Profile request - Auth header present:', !!authHeader);
    console.log('Profile request - Auth header value:', authHeader ? `${authHeader.substring(0, 50)}...` : 'null');
    
    if (!authHeader) {
      console.log('Profile request - No Authorization header');
      return c.json({ error: 'No authorization header provided' }, 401);
    }

    const accessToken = authHeader.split(' ')[1];
    if (!accessToken) {
      console.log('Profile request - No token in Authorization header');
      return c.json({ error: 'No token provided' }, 401);
    }

    console.log('Profile request - Token received (first 30 chars):', accessToken.substring(0, 30) + '...');
    console.log('Profile request - Verifying token with Supabase...');
    
    // Use a client with anon key to verify the user token (not service role)
    const userClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    );
    
    const { data: { user }, error } = await userClient.auth.getUser(accessToken);

    if (!user || error) {
      console.log('Profile request - Token verification failed:', error?.message);
      console.log('Profile request - Error details:', JSON.stringify(error));
      return c.json({ error: 'Invalid or expired token', code: 401, message: error?.message || 'Unauthorized' }, 401);
    }

    console.log('Profile request - User authenticated:', user.id);

    const profile = await kv.get(`user:${user.id}`);
    if (!profile) {
      console.log('Profile request - Profile not found for user:', user.id);
      return c.json({ error: 'Profile not found' }, 404);
    }

    console.log('Profile request - Success, returning profile for:', profile.name);
    return c.json({ profile });
  } catch (error) {
    console.log(`Error fetching profile: ${error}`);
    console.log('Error stack:', error.stack);
    return c.json({ error: 'Failed to fetch profile' }, 500);
  }
});

// Update user profile
app.put("/make-server-f25f69ec/profile", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];\n    
    const userClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    );
    
    const { data: { user }, error } = await userClient.auth.getUser(accessToken);

    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const updates = await c.req.json();
    const currentProfile = await kv.get(`user:${user.id}`);

    const updatedProfile = {
      ...currentProfile,
      ...updates,
      id: user.id, // Ensure ID doesn't change
    };

    await kv.set(`user:${user.id}`, updatedProfile);

    return c.json({ success: true, profile: updatedProfile });
  } catch (error) {
    console.log(`Error updating profile: ${error}`);
    return c.json({ error: 'Failed to update profile' }, 500);
  }
});

// Upload profile picture
app.post("/make-server-f25f69ec/profile/picture", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    console.log('Profile picture upload - checking auth...');
    
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);

    if (!user || error) {
      console.log('Profile picture upload - unauthorized:', error?.message);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    console.log('Profile picture upload - user authenticated:', user.id);

    const formData = await c.req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      console.log('Profile picture upload - no file provided');
      return c.json({ error: 'No file provided' }, 400);
    }

    console.log('Profile picture upload - file received:', file.name, file.size, file.type);

    // Upload to Supabase Storage
    const fileName = `${user.id}-${Date.now()}.jpg`;
    const bucketName = 'make-f25f69ec-profile-pics';
    
    const arrayBuffer = await file.arrayBuffer();
    console.log('Profile picture upload - uploading to storage...');
    
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(fileName, arrayBuffer, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) {
      console.log(`Profile picture upload - storage error: ${uploadError.message}`);
      return c.json({ error: 'Failed to upload image to storage' }, 500);
    }

    console.log('Profile picture upload - storage upload successful');

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(bucketName)
      .getPublicUrl(fileName);

    console.log('Profile picture upload - public URL generated:', publicUrl);

    // Update profile with image URL
    const currentProfile = await kv.get(`user:${user.id}`);
    
    if (!currentProfile) {
      console.log('Profile picture upload - profile not found');
      return c.json({ error: 'Profile not found' }, 404);
    }

    const wasProfileComplete = currentProfile.profileComplete;
    
    const updatedProfile = {
      ...currentProfile,
      imageUrl: publicUrl,
      profileComplete: true,
    };

    // Award bonus points for first profile picture upload
    if (!wasProfileComplete) {
      updatedProfile.buddyPoints = (currentProfile.buddyPoints || 0) + 50;
      console.log('Profile picture upload - awarded 50 buddy points. New balance:', updatedProfile.buddyPoints);
    }

    await kv.set(`user:${user.id}`, updatedProfile);
    console.log('Profile picture upload - profile updated successfully');

    return c.json({ 
      success: true, 
      imageUrl: publicUrl, 
      profile: updatedProfile 
    });
  } catch (error) {
    console.log(`Profile picture upload - server error: ${error}`);
    return c.json({ error: 'Failed to upload profile picture' }, 500);
  }
});

// ==================== BUDDY POINTS ROUTES ====================

// Award Buddy Points
app.post("/make-server-f25f69ec/buddy-points/award", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);

    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { points, reason } = await c.req.json();
    const profile = await kv.get(`user:${user.id}`);
    
    profile.buddyPoints = (profile.buddyPoints || 0) + points;
    await kv.set(`user:${user.id}`, profile);

    // Log the transaction
    const transactions = await kv.get(`buddy-points:${user.id}`) || [];
    transactions.push({
      points,
      reason,
      timestamp: new Date().toISOString(),
    });
    await kv.set(`buddy-points:${user.id}`, transactions);

    return c.json({ success: true, newBalance: profile.buddyPoints });
  } catch (error) {
    console.log(`Error awarding buddy points: ${error}`);
    return c.json({ error: 'Failed to award points' }, 500);
  }
});

// Get Buddy Points history
app.get("/make-server-f25f69ec/buddy-points/history", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);

    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const transactions = await kv.get(`buddy-points:${user.id}`) || [];
    return c.json({ transactions });
  } catch (error) {
    console.log(`Error fetching buddy points history: ${error}`);
    return c.json({ error: 'Failed to fetch history' }, 500);
  }
});

// ==================== DISCOVERY ROUTES ====================

// Get nearby users for discovery
app.get("/make-server-f25f69ec/discover", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    const userClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    );
    
    const { data: { user }, error } = await userClient.auth.getUser(accessToken);

    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Get all users
    const allUsers = await kv.getByPrefix('user:');
    
    // Get user's swipe history
    const swipeHistory = await kv.get(`swipes:${user.id}`) || { liked: [], passed: [] };

    // Filter out current user and already swiped users
    const availableUsers = allUsers
      .filter(u => 
        u.id !== user.id && 
        !swipeHistory.liked.includes(u.id) && 
        !swipeHistory.passed.includes(u.id)
      )
      .map(u => ({
        ...u,
        // In a real app, calculate distance based on actual coordinates
        distance: Math.random() * 10,
      }));

    return c.json({ users: availableUsers });
  } catch (error) {
    console.log(`Error fetching discovery users: ${error}`);
    return c.json({ error: 'Failed to fetch users' }, 500);
  }
});

// ==================== SWIPE ROUTES ====================

// Record a swipe (like or pass)
app.post("/make-server-f25f69ec/swipe", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    const userClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    );
    
    const { data: { user }, error } = await userClient.auth.getUser(accessToken);

    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { targetUserId, action } = await c.req.json(); // action: 'like' or 'pass'

    // Get or create swipe history
    const swipeHistory = await kv.get(`swipes:${user.id}`) || { liked: [], passed: [] };

    if (action === 'like') {
      swipeHistory.liked.push(targetUserId);

      // Check if target user also liked current user (match!)
      const targetSwipes = await kv.get(`swipes:${targetUserId}`) || { liked: [], passed: [] };
      const isMatch = targetSwipes.liked.includes(user.id);

      if (isMatch) {
        // Create match record
        const matchId = `${[user.id, targetUserId].sort().join(':')}`;
        await kv.set(`match:${matchId}`, {
          users: [user.id, targetUserId],
          matchedAt: new Date().toISOString(),
        });

        // Add to each user's match list
        const userMatches = await kv.get(`matches:${user.id}`) || [];
        userMatches.push(targetUserId);
        await kv.set(`matches:${user.id}`, userMatches);

        const targetMatches = await kv.get(`matches:${targetUserId}`) || [];
        targetMatches.push(user.id);
        await kv.set(`matches:${targetUserId}`, targetMatches);

        await kv.set(`swipes:${user.id}`, swipeHistory);
        return c.json({ isMatch: true, targetUserId });
      }
    } else {
      swipeHistory.passed.push(targetUserId);
    }

    await kv.set(`swipes:${user.id}`, swipeHistory);
    return c.json({ isMatch: false });
  } catch (error) {
    console.log(`Error recording swipe: ${error}`);
    return c.json({ error: 'Failed to record swipe' }, 500);
  }
});

// ==================== MATCH ROUTES ====================

// Get all matches for current user
app.get("/make-server-f25f69ec/matches", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    const userClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    );
    
    const { data: { user }, error } = await userClient.auth.getUser(accessToken);

    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const matchUserIds = await kv.get(`matches:${user.id}`) || [];
    
    // Fetch full user profiles for matches
    const matchProfiles = await Promise.all(
      matchUserIds.map(async (matchId: string) => {
        const profile = await kv.get(`user:${matchId}`);
        return profile ? { ...profile, distance: Math.random() * 10 } : null;
      })
    );

    const matches = matchProfiles.filter(m => m !== null);

    return c.json({ matches });
  } catch (error) {
    console.log(`Error fetching matches: ${error}`);
    return c.json({ error: 'Failed to fetch matches' }, 500);
  }
});

Deno.serve(app.fetch);