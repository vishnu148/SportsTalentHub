import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import multer from "multer";
import { Server as SocketIOServer } from "socket.io";
import { storage } from "./storage";
import { 
  generateToken, 
  verifyOTP, 
  sendOTP,
  authenticateToken,
  hashPassword,
  comparePassword,
  type AuthRequest 
} from "./auth";
import { generateSportsAnalysis, generateCoachingTips } from "./openai";
import { insertUserSchema, insertAthleteProfileSchema, insertCoachProfileSchema } from "@shared/schema";

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('video/') || file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video and image files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  app.use(express.json());

  // Auth Routes
  app.post('/api/auth/send-otp', async (req, res) => {
    try {
      const { phone } = req.body;
      
      if (!phone) {
        return res.status(400).json({ error: 'Phone number is required' });
      }

      const result = await sendOTP(phone);
      
      if (result.success) {
        res.json({ message: result.message, sessionId: result.sessionId });
      } else {
        res.status(400).json({ error: result.message });
      }
    } catch (error) {
      console.error('Send OTP error:', error);
      res.status(500).json({ error: 'Failed to send OTP' });
    }
  });

  app.post('/api/auth/verify-otp', async (req, res) => {
    try {
      const { phone, code } = req.body;

      if (!phone || !code) {
        return res.status(400).json({ error: 'Phone and code are required' });
      }

      const result = await verifyOTP(phone, code);
      if (!result.success) {
        return res.status(400).json({ error: result.message });
      }

      // Check if user exists
      const existingUser = await storage.getUserByPhone(phone);
      if (existingUser) {
        const token = generateToken(existingUser.id, existingUser.role, existingUser.phone);
        
        // Get profile
        let profile = null;
        if (existingUser.role === 'athlete') {
          profile = await storage.getAthleteProfile(existingUser.id);
        } else if (existingUser.role === 'coach') {
          profile = await storage.getCoachProfile(existingUser.id);
        }

        return res.json({ 
          token, 
          user: existingUser, 
          profile,
          isNewUser: false 
        });
      }

      res.json({ message: 'OTP verified', isNewUser: true });
    } catch (error) {
      console.error('Verify OTP error:', error);
      res.status(500).json({ error: 'Failed to verify OTP' });
    }
  });

  app.post('/api/auth/register', async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if phone is already registered
      const existingUser = await storage.getUserByPhone(userData.phone);
      if (existingUser) {
        return res.status(400).json({ error: 'Phone number already registered' });
      }

      // Create user
      const user = await storage.createUser(userData);

      // Create profile based on role
      let profile = null;
      if (user.role === 'athlete') {
        const athleteData = insertAthleteProfileSchema.parse(req.body);
        profile = await storage.createAthleteProfile({
          ...athleteData,
          user_id: user.id
        });
      } else if (user.role === 'coach') {
        const coachData = insertCoachProfileSchema.parse(req.body);
        profile = await storage.createCoachProfile({
          ...coachData,
          user_id: user.id
        });
      }

      const token = generateToken(user.id, user.role, user.phone);

      res.status(201).json({ token, user, profile });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ error: 'Failed to register user' });
    }
  });

  // Protected routes
  app.get('/api/users/me', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const user = await storage.getUser(req.user!.id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      let profile = null;
      if (user.role === 'athlete') {
        profile = await storage.getAthleteProfile(user.id);
      } else if (user.role === 'coach') {
        profile = await storage.getCoachProfile(user.id);
      }

      res.json({ user, profile });
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({ error: 'Failed to get user' });
    }
  });

  // Video upload and analysis
  app.post('/api/videos/upload', authenticateToken, upload.single('video'), async (req: AuthRequest, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No video file provided' });
      }

      const { sport } = req.body;
      if (!sport) {
        return res.status(400).json({ error: 'Sport is required' });
      }

      // Get athlete profile
      const athleteProfile = await storage.getAthleteProfile(req.user!.id);
      if (!athleteProfile) {
        return res.status(400).json({ error: 'Athlete profile not found' });
      }

      // Create video record
      const video = await storage.createVideo({
        athlete_id: athleteProfile.id,
        sport,
        video_url: req.file.path,
        thumbnail_url: '', // Generate thumbnail in production
      });

      res.json({ video, message: 'Video uploaded successfully' });
    } catch (error) {
      console.error('Video upload error:', error);
      res.status(500).json({ error: 'Failed to upload video' });
    }
  });

  app.post('/api/videos/:id/analyze', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const { keypoints } = req.body;

      const video = await storage.getVideo(id);
      if (!video) {
        return res.status(404).json({ error: 'Video not found' });
      }

      // Mock keypoint data if not provided
      const mockKeypoints = keypoints || {
        sport: video.sport,
        keypoints: Array.from({ length: 30 }, (_, i) => ({
          x: Math.random() * 640,
          y: Math.random() * 480,
          visibility: Math.random() * 0.5 + 0.5,
          timestamp: i * 33.33 // 30fps
        })),
        angles: {
          backlift: Math.random() * 20 + 60, // 60-80 degrees
          headPosition: Math.random() * 10 + 85, // 85-95 degrees
          footwork: Math.random() * 15 + 70 // 70-85 degrees
        },
        metrics: {
          speed: Math.random() * 30 + 70, // 70-100
          consistency: Math.random() * 25 + 75 // 75-100
        }
      };

      // Generate AI analysis
      const analysis = await generateSportsAnalysis(mockKeypoints);

      // Update video with analysis
      const updatedVideo = await storage.updateVideoAnalysis(id, analysis, analysis.overallScore);

      res.json({ analysis, video: updatedVideo });
    } catch (error) {
      console.error('Video analysis error:', error);
      res.status(500).json({ error: 'Failed to analyze video' });
    }
  });

  app.get('/api/athletes/:id/videos', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const videos = await storage.getAthleteVideos(id);
      res.json(videos);
    } catch (error) {
      console.error('Get videos error:', error);
      res.status(500).json({ error: 'Failed to get videos' });
    }
  });

  // Coach requests
  app.post('/api/coach-requests', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { athlete_id, coach_id } = req.body;

      if (!athlete_id || !coach_id) {
        return res.status(400).json({ error: 'Athlete ID and Coach ID are required' });
      }

      const request = await storage.createCoachRequest(athlete_id, coach_id);
      res.status(201).json(request);
    } catch (error) {
      console.error('Coach request error:', error);
      res.status(500).json({ error: 'Failed to create coach request' });
    }
  });

  app.post('/api/coach-requests/:id/accept', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const request = await storage.updateCoachRequestStatus(id, 'accepted');
      
      if (!request) {
        return res.status(404).json({ error: 'Request not found' });
      }

      res.json(request);
    } catch (error) {
      console.error('Accept request error:', error);
      res.status(500).json({ error: 'Failed to accept request' });
    }
  });

  app.post('/api/coach-requests/:id/decline', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const request = await storage.updateCoachRequestStatus(id, 'declined');
      
      if (!request) {
        return res.status(404).json({ error: 'Request not found' });
      }

      res.json(request);
    } catch (error) {
      console.error('Decline request error:', error);
      res.status(500).json({ error: 'Failed to decline request' });
    }
  });

  app.get('/api/coach-requests', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const requests = await storage.getCoachRequests(req.user!.id, req.user!.role as 'athlete' | 'coach');
      res.json(requests);
    } catch (error) {
      console.error('Get requests error:', error);
      res.status(500).json({ error: 'Failed to get requests' });
    }
  });

  // Search and discovery
  app.get('/api/explore', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { role, sport, query } = req.query;
      
      const results = await storage.searchUsers(
        query as string || '', 
        role as 'athlete' | 'coach', 
        sport as string
      );
      
      res.json(results);
    } catch (error) {
      console.error('Search error:', error);
      res.status(500).json({ error: 'Failed to search users' });
    }
  });

  // Messages
  app.get('/api/messages/:userId', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { userId } = req.params;
      const messages = await storage.getMessages(req.user!.id, userId);
      res.json(messages);
    } catch (error) {
      console.error('Get messages error:', error);
      res.status(500).json({ error: 'Failed to get messages' });
    }
  });

  app.get('/api/conversations', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const conversations = await storage.getUserConversations(req.user!.id);
      res.json(conversations);
    } catch (error) {
      console.error('Get conversations error:', error);
      res.status(500).json({ error: 'Failed to get conversations' });
    }
  });

  // Create HTTP server and add Socket.IO
  const httpServer = createServer(app);
  
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  // Socket.IO for real-time chat
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('join_room', (userId) => {
      socket.join(`user_${userId}`);
    });

    socket.on('send_message', async (data) => {
      try {
        const { fromUser, toUser, content } = data;
        
        // Save message to database
        const message = await storage.createMessage(fromUser, toUser, content);
        
        // Send to recipient
        socket.to(`user_${toUser}`).emit('new_message', message);
        
        // Confirm to sender
        socket.emit('message_sent', message);
      } catch (error) {
        console.error('Socket message error:', error);
        socket.emit('message_error', { error: 'Failed to send message' });
      }
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });

  return httpServer;
}