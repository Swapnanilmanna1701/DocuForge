import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb, timestamp, boolean, serial } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 255 }).notNull().unique(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  fullName: varchar("full_name", { length: 255 }),
  mobileNo: varchar("mobile_no", { length: 20 }),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const generatedDocuments = pgTable("generated_documents", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  documentType: varchar("document_type", { length: 50 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  content: jsonb("content").notNull(),
  businessIdea: text("business_idea").notNull(),
  additionalContext: jsonb("additional_context"),
  confidence: integer("confidence").default(75),
  status: varchar("status", { length: 20 }).default("draft"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const userActions = pgTable("user_actions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }),
  action: varchar("action", { length: 100 }).notNull(),
  targetType: varchar("target_type", { length: 50 }),
  targetId: integer("target_id"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  documents: many(generatedDocuments),
  actions: many(userActions),
}));

export const documentsRelations = relations(generatedDocuments, ({ one }) => ({
  user: one(users, {
    fields: [generatedDocuments.userId],
    references: [users.id],
  }),
}));

export const actionsRelations = relations(userActions, ({ one }) => ({
  user: one(users, {
    fields: [userActions.userId],
    references: [users.id],
  }),
}));

// Zod schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  passwordHash: true,
}).extend({
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
});

export const insertDocumentSchema = createInsertSchema(generatedDocuments).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export const generateDocumentSchema = z.object({
  documentType: z.enum(["business_model_canvas", "competitor_analysis", "pitch_deck_outline"]),
  businessIdea: z.string().min(10, "Business idea must be at least 10 characters"),
  additionalContext: z.object({
    industry: z.string().optional(),
    stage: z.string().optional(),
    targetMarket: z.string().optional(),
  }).optional(),
});

export const insertUserActionSchema = createInsertSchema(userActions).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type LoginCredentials = z.infer<typeof loginSchema>;
export type GeneratedDocument = typeof generatedDocuments.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type GenerateDocumentRequest = z.infer<typeof generateDocumentSchema>;
export type UserAction = typeof userActions.$inferSelect;
export type InsertUserAction = z.infer<typeof insertUserActionSchema>;

// Document content types
export type BusinessModelCanvas = {
  keyPartners: string[];
  keyActivities: string[];
  keyResources: string[];
  valuePropositions: string[];
  customerRelationships: string[];
  channels: string[];
  customerSegments: string[];
  costStructure: string[];
  revenueStreams: string[];
};

export type CompetitorAnalysis = {
  competitors: Array<{
    name: string;
    description: string;
    strengths: string[];
    weaknesses: string[];
    marketPosition: string;
    pricingModel: string;
    targetCustomers: string[];
  }>;
  competitiveAdvantages: string[];
  marketGaps: string[];
  recommendations: string[];
};

export type PitchDeckOutline = {
  slides: Array<{
    title: string;
    type: string;
    keyPoints: string[];
    speakerNotes: string;
    suggestedVisuals: string[];
  }>;
  totalSlides: number;
  estimatedDuration: string;
};
