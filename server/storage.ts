import { users, generatedDocuments, userActions, type User, type InsertUser, type GeneratedDocument, type InsertDocument, type UserAction, type InsertUserAction } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User management
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser & { passwordHash: string }): Promise<User>;
  updateUser(id: number, updates: Partial<User>): Promise<User | undefined>;
  
  // Document management
  createDocument(document: InsertDocument & { userId: number }): Promise<GeneratedDocument>;
  getDocument(id: number): Promise<GeneratedDocument | undefined>;
  getUserDocuments(userId: number): Promise<GeneratedDocument[]>;
  updateDocument(id: number, updates: Partial<GeneratedDocument>): Promise<GeneratedDocument | undefined>;
  deleteDocument(id: number): Promise<boolean>;
  
  // User actions
  logUserAction(action: InsertUserAction): Promise<UserAction>;
  getUserActions(userId: number, limit?: number): Promise<UserAction[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser & { passwordHash: string }): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        ...insertUser,
        updatedAt: new Date(),
      })
      .returning();
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async createDocument(document: InsertDocument & { userId: number }): Promise<GeneratedDocument> {
    const [doc] = await db
      .insert(generatedDocuments)
      .values({
        ...document,
        updatedAt: new Date(),
      })
      .returning();
    return doc;
  }

  async getDocument(id: number): Promise<GeneratedDocument | undefined> {
    const [document] = await db
      .select()
      .from(generatedDocuments)
      .where(eq(generatedDocuments.id, id));
    return document || undefined;
  }

  async getUserDocuments(userId: number): Promise<GeneratedDocument[]> {
    return await db
      .select()
      .from(generatedDocuments)
      .where(eq(generatedDocuments.userId, userId))
      .orderBy(desc(generatedDocuments.createdAt));
  }

  async updateDocument(id: number, updates: Partial<GeneratedDocument>): Promise<GeneratedDocument | undefined> {
    const [document] = await db
      .update(generatedDocuments)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(generatedDocuments.id, id))
      .returning();
    return document || undefined;
  }

  async deleteDocument(id: number): Promise<boolean> {
    const result = await db
      .delete(generatedDocuments)
      .where(eq(generatedDocuments.id, id))
      .returning();
    return result.length > 0;
  }

  async logUserAction(action: InsertUserAction): Promise<UserAction> {
    const [userAction] = await db
      .insert(userActions)
      .values(action)
      .returning();
    return userAction;
  }

  async getUserActions(userId: number, limit: number = 50): Promise<UserAction[]> {
    return await db
      .select()
      .from(userActions)
      .where(eq(userActions.userId, userId))
      .orderBy(desc(userActions.createdAt))
      .limit(limit);
  }
}

export const storage = new DatabaseStorage();
