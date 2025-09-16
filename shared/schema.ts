import { sql } from "drizzle-orm";
import { pgTable, text, varchar, uuid, boolean, integer, timestamp, json, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  role: varchar("role", { enum: ["athlete", "coach", "admin"] }).notNull(),
  full_name: text("full_name").notNull(),
  email: text("email").unique(),
  phone: text("phone").unique().notNull(),
  phone_verified: boolean("phone_verified").default(false),
  password_hash: text("password_hash"),
  bio: text("bio"),
  profile_image_url: text("profile_image_url"),
  location: text("location"),
  created_at: timestamp("created_at").defaultNow(),
});

export const athlete_profiles = pgTable("athlete_profiles", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  user_id: uuid("user_id").references(() => users.id).unique(),
  age: integer("age"),
  gender: varchar("gender"),
  sport: varchar("sport").notNull(),
  badges: json("badges").$type<string[]>(),
  followers_count: integer("followers_count").default(0),
  following_count: integer("following_count").default(0),
});

export const coach_profiles = pgTable("coach_profiles", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  user_id: uuid("user_id").references(() => users.id).unique(),
  experience_years: integer("experience_years"),
  specializations: text("specializations").array(),
  cert_docs_url: text("cert_docs_url").array(),
  is_verified: boolean("is_verified").default(false),
  verification_submitted_at: timestamp("verification_submitted_at"),
  followers_count: integer("followers_count").default(0),
});

export const coach_requests = pgTable("coach_requests", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  athlete_id: uuid("athlete_id").references(() => athlete_profiles.id),
  coach_id: uuid("coach_id").references(() => coach_profiles.id),
  status: varchar("status", { enum: ["pending", "accepted", "declined", "cancelled"] }).default("pending"),
  created_at: timestamp("created_at").defaultNow(),
});

export const videos = pgTable("videos", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  athlete_id: uuid("athlete_id").references(() => athlete_profiles.id),
  sport: varchar("sport").notNull(),
  video_url: text("video_url"),
  thumbnail_url: text("thumbnail_url"),
  analysis_json: json("analysis_json"),
  score: decimal("score", { precision: 4, scale: 2 }),
  is_verified: boolean("is_verified").default(false),
  created_at: timestamp("created_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  from_user: uuid("from_user").references(() => users.id),
  to_user: uuid("to_user").references(() => users.id),
  content: text("content").notNull(),
  attachment_url: text("attachment_url"),
  created_at: timestamp("created_at").defaultNow(),
  seen_at: timestamp("seen_at"),
});

export const reports = pgTable("reports", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  video_id: uuid("video_id").references(() => videos.id),
  coach_id: uuid("coach_id").references(() => coach_profiles.id),
  analysis_json: json("analysis_json"),
  coach_notes: text("coach_notes"),
  created_at: timestamp("created_at").defaultNow(),
});

export const connections = pgTable("connections", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  follower_user_id: uuid("follower_user_id").references(() => users.id),
  followed_user_id: uuid("followed_user_id").references(() => users.id),
  created_at: timestamp("created_at").defaultNow(),
});

// Sports list constant
export const SPORTS_LIST = [
  "Cricket", "Kabaddi", "Hockey", "Football", "Badminton", "Athletics",
  "Volleyball", "Wrestling", "Weightlifting", "Boxing", "Archery", "Shooting",
  "Gymnastics", "Judo", "Swimming", "Table Tennis", "Tennis", "Basketball",
  "Cycling", "Rowing", "Sailing", "Equestrian", "Golf", "Rugby", "Handball",
  "Taekwondo", "Fencing", "Canoeing", "Triathlon", "Baseball/Softball"
] as const;

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  role: true,
  full_name: true,
  email: true,
  phone: true,
  bio: true,
  profile_image_url: true,
  location: true,
});

export const insertAthleteProfileSchema = createInsertSchema(athlete_profiles).pick({
  user_id: true,
  age: true,
  gender: true,
  sport: true,
  badges: true,
});

export const insertCoachProfileSchema = createInsertSchema(coach_profiles).pick({
  user_id: true,
  experience_years: true,
  specializations: true,
});

export const insertVideoSchema = createInsertSchema(videos).pick({
  sport: true,
  video_url: true,
  thumbnail_url: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertAthleteProfile = z.infer<typeof insertAthleteProfileSchema>;
export type AthleteProfile = typeof athlete_profiles.$inferSelect;
export type InsertCoachProfile = z.infer<typeof insertCoachProfileSchema>;
export type CoachProfile = typeof coach_profiles.$inferSelect;
export type InsertVideo = z.infer<typeof insertVideoSchema>;
export type Video = typeof videos.$inferSelect;
export type CoachRequest = typeof coach_requests.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type Report = typeof reports.$inferSelect;
export type Connection = typeof connections.$inferSelect;
export type SportType = typeof SPORTS_LIST[number];