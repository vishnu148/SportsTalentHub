import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq, and, or } from "drizzle-orm";
import { 
  users, 
  athlete_profiles, 
  coach_profiles, 
  coach_requests,
  videos,
  messages,
  type User, 
  type InsertUser,
  type AthleteProfile,
  type InsertAthleteProfile,
  type CoachProfile,
  type InsertCoachProfile,
  type Video,
  type InsertVideo,
  type CoachRequest,
  type Message
} from "@shared/schema";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined>;

  // Profile operations
  getAthleteProfile(userId: string): Promise<AthleteProfile | undefined>;
  createAthleteProfile(profile: InsertAthleteProfile): Promise<AthleteProfile>;
  updateAthleteProfile(userId: string, data: Partial<InsertAthleteProfile>): Promise<AthleteProfile | undefined>;

  getCoachProfile(userId: string): Promise<CoachProfile | undefined>;
  createCoachProfile(profile: InsertCoachProfile): Promise<CoachProfile>;
  updateCoachProfile(userId: string, data: Partial<InsertCoachProfile>): Promise<CoachProfile | undefined>;

  // Video operations
  createVideo(video: InsertVideo & { athlete_id: string }): Promise<Video>;
  getVideo(id: string): Promise<Video | undefined>;
  getAthleteVideos(athleteId: string): Promise<Video[]>;
  updateVideoAnalysis(id: string, analysis: any, score: number): Promise<Video | undefined>;

  // Coach request operations
  createCoachRequest(athleteId: string, coachId: string): Promise<CoachRequest>;
  getCoachRequests(userId: string, role: 'athlete' | 'coach'): Promise<CoachRequest[]>;
  updateCoachRequestStatus(id: string, status: 'accepted' | 'declined' | 'cancelled'): Promise<CoachRequest | undefined>;

  // Message operations
  createMessage(fromUser: string, toUser: string, content: string, attachmentUrl?: string): Promise<Message>;
  getMessages(userId1: string, userId2: string): Promise<Message[]>;
  getUserConversations(userId: string): Promise<{user: User, lastMessage: Message}[]>;

  // Search operations
  searchUsers(query: string, role?: 'athlete' | 'coach', sport?: string): Promise<(User & {profile: AthleteProfile | CoachProfile})[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.phone, phone));
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    if (!email) return undefined;
    const result = await db.select().from(users).where(eq(users.email, email));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values({
      ...insertUser,
      phone_verified: false,
      created_at: new Date(),
    }).returning();
    return result[0];
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined> {
    const result = await db.update(users)
      .set(data)
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  async getAthleteProfile(userId: string): Promise<AthleteProfile | undefined> {
    const result = await db.select().from(athlete_profiles).where(eq(athlete_profiles.user_id, userId));
    return result[0];
  }

  async createAthleteProfile(profile: InsertAthleteProfile): Promise<AthleteProfile> {
    const payload: typeof athlete_profiles.$inferInsert = {
      user_id: profile.user_id ?? null,
      age: profile.age ?? null,
      gender: profile.gender ?? null,
      sport: profile.sport,
      badges: profile.badges as string[] | null,
    };
    const result = await db.insert(athlete_profiles).values(payload).returning();
    return result[0];
  }

  async updateAthleteProfile(userId: string, data: Partial<InsertAthleteProfile>): Promise<AthleteProfile | undefined> {
    const updateData: any = { ...data };
    const result = await db.update(athlete_profiles)
      .set(updateData)
      .where(eq(athlete_profiles.user_id, userId))
      .returning();
    return result[0];
  }

  async getCoachProfile(userId: string): Promise<CoachProfile | undefined> {
    const result = await db.select().from(coach_profiles).where(eq(coach_profiles.user_id, userId));
    return result[0];
  }

  async createCoachProfile(profile: InsertCoachProfile): Promise<CoachProfile> {
    const result = await db.insert(coach_profiles).values({
      ...profile,
      followers_count: 0,
      is_verified: false
    }).returning();
    return result[0];
  }

  async updateCoachProfile(userId: string, data: Partial<InsertCoachProfile>): Promise<CoachProfile | undefined> {
    const result = await db.update(coach_profiles)
      .set(data)
      .where(eq(coach_profiles.user_id, userId))
      .returning();
    return result[0];
  }

  async createVideo(video: InsertVideo & { athlete_id: string }): Promise<Video> {
    const result = await db.insert(videos).values({
      ...video,
      created_at: new Date(),
    }).returning();
    return result[0];
  }

  async getVideo(id: string): Promise<Video | undefined> {
    const result = await db.select().from(videos).where(eq(videos.id, id));
    return result[0];
  }

  async getAthleteVideos(athleteId: string): Promise<Video[]> {
    return await db.select().from(videos).where(eq(videos.athlete_id, athleteId));
  }

  async updateVideoAnalysis(id: string, analysis: any, score: number): Promise<Video | undefined> {
    const result = await db.update(videos)
      .set({ 
        analysis_json: analysis,
        score: score.toString()
      })
      .where(eq(videos.id, id))
      .returning();
    return result[0];
  }

  async createCoachRequest(athleteId: string, coachId: string): Promise<CoachRequest> {
    const result = await db.insert(coach_requests).values({
      athlete_id: athleteId,
      coach_id: coachId,
      status: 'pending',
      created_at: new Date(),
    }).returning();
    return result[0];
  }

  async getCoachRequests(userId: string, role: 'athlete' | 'coach'): Promise<CoachRequest[]> {
    if (role === 'athlete') {
      return await db.select().from(coach_requests).where(eq(coach_requests.athlete_id, userId));
    } else {
      return await db.select().from(coach_requests).where(eq(coach_requests.coach_id, userId));
    }
  }

  async updateCoachRequestStatus(id: string, status: 'accepted' | 'declined' | 'cancelled'): Promise<CoachRequest | undefined> {
    const result = await db.update(coach_requests)
      .set({ status })
      .where(eq(coach_requests.id, id))
      .returning();
    return result[0];
  }

  async createMessage(fromUser: string, toUser: string, content: string, attachmentUrl?: string): Promise<Message> {
    const result = await db.insert(messages).values({
      from_user: fromUser,
      to_user: toUser,
      content,
      attachment_url: attachmentUrl,
      created_at: new Date(),
    }).returning();
    return result[0];
  }

  async getMessages(userId1: string, userId2: string): Promise<Message[]> {
    return await db.select().from(messages).where(
      or(
        and(eq(messages.from_user, userId1), eq(messages.to_user, userId2)),
        and(eq(messages.from_user, userId2), eq(messages.to_user, userId1))
      )
    );
  }

  async getUserConversations(userId: string): Promise<{user: User, lastMessage: Message}[]> {
    // This is a simplified version - in production you'd want a more efficient query
    const userMessages = await db.select().from(messages).where(
      or(eq(messages.from_user, userId), eq(messages.to_user, userId))
    );

    const conversationMap = new Map<string, Message>();
    
    for (const message of userMessages) {
      const otherUserId = message.from_user === userId ? message.to_user : message.from_user;
      if (!otherUserId) continue;
      
      const existing = conversationMap.get(otherUserId);
      if (!existing || (message.created_at && existing.created_at && message.created_at > existing.created_at)) {
        conversationMap.set(otherUserId, message);
      }
    }

    const conversations = [];
    const entries = Array.from(conversationMap.entries());
    for (const [otherUserId, lastMessage] of entries) {
      const user = await this.getUser(otherUserId);
      if (user) {
        conversations.push({ user, lastMessage });
      }
    }

    return conversations;
  }

  async searchUsers(query: string, role?: 'athlete' | 'coach', sport?: string): Promise<(User & {profile: AthleteProfile | CoachProfile})[]> {
    // This is a simplified search - in production you'd want full-text search
    const userResults = await db.select().from(users);
    
    let filtered = userResults.filter(user => {
      if (role && user.role !== role) return false;
      if (query && !user.full_name.toLowerCase().includes(query.toLowerCase()) && 
          !user.location?.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });

    const results = [];
    for (const user of filtered) {
      let profile;
      if (user.role === 'athlete') {
        profile = await this.getAthleteProfile(user.id);
      } else if (user.role === 'coach') {
        profile = await this.getCoachProfile(user.id);
      }

      if (profile && sport) {
        if (user.role === 'athlete' && (profile as AthleteProfile).sport !== sport) continue;
        if (user.role === 'coach' && !(profile as CoachProfile).specializations?.includes(sport)) continue;
      }

      if (profile) {
        results.push({ ...user, profile });
      }
    }

    return results;
  }
}

export const storage = new DatabaseStorage();