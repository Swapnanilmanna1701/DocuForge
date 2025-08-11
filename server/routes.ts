import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { storage } from "./storage";
import { insertUserSchema, loginSchema, generateDocumentSchema } from "@shared/schema";
import { registerUser, loginUser, getUserFromToken, verifyToken } from "./services/auth";
import { generateDocument, getUserDocuments, getDocument, updateDocument, deleteDocument } from "./services/documentGenerator";

// Middleware to authenticate requests
async function authenticateToken(req: Request, res: Response, next: any) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ message: "Access token required" });
  }

  try {
    const user = await getUserFromToken(token);
    if (!user) {
      return res.status(403).json({ message: "Invalid or expired token" });
    }
    
    (req as any).user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const result = await registerUser(userData);
      
      res.status(201).json({
        message: "User registered successfully",
        user: result.user,
        token: result.token,
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(400).json({ 
        message: error instanceof Error ? error.message : "Registration failed" 
      });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const credentials = loginSchema.parse(req.body);
      const result = await loginUser(credentials);
      
      res.json({
        message: "Login successful",
        user: result.user,
        token: result.token,
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(401).json({ 
        message: error instanceof Error ? error.message : "Login failed" 
      });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req: Request, res: Response) => {
    res.json({ user: (req as any).user });
  });

  app.post("/api/auth/logout", authenticateToken, async (req: Request, res: Response) => {
    const user = (req as any).user;
    
    // Log logout action
    await storage.logUserAction({
      userId: user.id,
      action: "user_logged_out",
      targetType: "user",
      targetId: user.id,
      metadata: {
        logoutTime: new Date().toISOString(),
      },
    });

    res.json({ message: "Logged out successfully" });
  });

  // Document generation routes
  app.post("/api/documents/generate", authenticateToken, async (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      const request = generateDocumentSchema.parse(req.body);
      
      const document = await generateDocument(user.id, request);
      
      res.json({
        success: true,
        data: document,
      });
    } catch (error) {
      console.error("Document generation error:", error);
      res.status(400).json({ 
        success: false,
        message: error instanceof Error ? error.message : "Document generation failed" 
      });
    }
  });

  app.get("/api/documents", authenticateToken, async (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      const documents = await getUserDocuments(user.id);
      
      res.json({
        success: true,
        data: documents,
      });
    } catch (error) {
      console.error("Get documents error:", error);
      res.status(500).json({ 
        success: false,
        message: "Failed to fetch documents" 
      });
    }
  });

  app.get("/api/documents/:id", authenticateToken, async (req: Request, res: Response) => {
    try {
      const documentId = parseInt(req.params.id);
      const user = (req as any).user;
      
      const document = await getDocument(documentId);
      
      if (!document) {
        return res.status(404).json({ 
          success: false,
          message: "Document not found" 
        });
      }

      // Check if user owns the document
      if (document.userId !== user.id) {
        return res.status(403).json({ 
          success: false,
          message: "Access denied" 
        });
      }

      // Log document view
      await storage.logUserAction({
        userId: user.id,
        action: "document_viewed",
        targetType: "document",
        targetId: documentId,
        metadata: {
          documentType: document.documentType,
          title: document.title,
        },
      });
      
      res.json({
        success: true,
        data: document,
      });
    } catch (error) {
      console.error("Get document error:", error);
      res.status(500).json({ 
        success: false,
        message: "Failed to fetch document" 
      });
    }
  });

  app.put("/api/documents/:id", authenticateToken, async (req: Request, res: Response) => {
    try {
      const documentId = parseInt(req.params.id);
      const user = (req as any).user;
      const updates = req.body;
      
      const existingDocument = await getDocument(documentId);
      
      if (!existingDocument) {
        return res.status(404).json({ 
          success: false,
          message: "Document not found" 
        });
      }

      // Check if user owns the document
      if (existingDocument.userId !== user.id) {
        return res.status(403).json({ 
          success: false,
          message: "Access denied" 
        });
      }

      const updatedDocument = await updateDocument(documentId, updates);
      
      // Log document update
      await storage.logUserAction({
        userId: user.id,
        action: "document_updated",
        targetType: "document",
        targetId: documentId,
        metadata: {
          documentType: existingDocument.documentType,
          title: existingDocument.title,
          updatedFields: Object.keys(updates),
        },
      });
      
      res.json({
        success: true,
        data: updatedDocument,
      });
    } catch (error) {
      console.error("Update document error:", error);
      res.status(500).json({ 
        success: false,
        message: "Failed to update document" 
      });
    }
  });

  app.delete("/api/documents/:id", authenticateToken, async (req: Request, res: Response) => {
    try {
      const documentId = parseInt(req.params.id);
      const user = (req as any).user;
      
      const existingDocument = await getDocument(documentId);
      
      if (!existingDocument) {
        return res.status(404).json({ 
          success: false,
          message: "Document not found" 
        });
      }

      // Check if user owns the document
      if (existingDocument.userId !== user.id) {
        return res.status(403).json({ 
          success: false,
          message: "Access denied" 
        });
      }

      const deleted = await deleteDocument(documentId);
      
      if (deleted) {
        // Log document deletion
        await storage.logUserAction({
          userId: user.id,
          action: "document_deleted",
          targetType: "document",
          targetId: documentId,
          metadata: {
            documentType: existingDocument.documentType,
            title: existingDocument.title,
          },
        });
      }
      
      res.json({
        success: true,
        message: "Document deleted successfully",
      });
    } catch (error) {
      console.error("Delete document error:", error);
      res.status(500).json({ 
        success: false,
        message: "Failed to delete document" 
      });
    }
  });

  // Export document route (placeholder for PDF/DOCX export)
  app.get("/api/documents/:id/export", authenticateToken, async (req: Request, res: Response) => {
    try {
      const documentId = parseInt(req.params.id);
      const format = req.query.format as string || "pdf";
      const user = (req as any).user;
      
      const document = await getDocument(documentId);
      
      if (!document) {
        return res.status(404).json({ 
          success: false,
          message: "Document not found" 
        });
      }

      // Check if user owns the document
      if (document.userId !== user.id) {
        return res.status(403).json({ 
          success: false,
          message: "Access denied" 
        });
      }

      // Log document export
      await storage.logUserAction({
        userId: user.id,
        action: "document_exported",
        targetType: "document",
        targetId: documentId,
        metadata: {
          documentType: document.documentType,
          title: document.title,
          exportFormat: format,
        },
      });

      // For now, return the document data - actual PDF/DOCX generation would be implemented here
      res.json({
        success: true,
        message: `Document export in ${format.toUpperCase()} format initiated`,
        data: {
          document,
          format,
          downloadUrl: `/api/documents/${documentId}/download?format=${format}`,
        },
      });
    } catch (error) {
      console.error("Export document error:", error);
      res.status(500).json({ 
        success: false,
        message: "Failed to export document" 
      });
    }
  });

  // User actions analytics route
  app.get("/api/analytics/actions", authenticateToken, async (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      const limit = parseInt(req.query.limit as string) || 50;
      
      const actions = await storage.getUserActions(user.id, limit);
      
      res.json({
        success: true,
        data: actions,
      });
    } catch (error) {
      console.error("Get user actions error:", error);
      res.status(500).json({ 
        success: false,
        message: "Failed to fetch user actions" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
