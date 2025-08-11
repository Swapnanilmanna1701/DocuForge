import { GenerateDocumentRequest, BusinessModelCanvas, CompetitorAnalysis, PitchDeckOutline } from "@shared/schema";
import { generateBusinessModelCanvas, generateCompetitorAnalysis, generatePitchDeckOutline } from "./gemini";
import { storage } from "../storage";

export interface GeneratedDocumentResult {
  id: number;
  documentType: string;
  title: string;
  content: BusinessModelCanvas | CompetitorAnalysis | PitchDeckOutline;
  confidence: number;
  status: string;
  createdAt: Date;
}

export async function generateDocument(
  userId: number,
  request: GenerateDocumentRequest
): Promise<GeneratedDocumentResult> {
  try {
    let content: BusinessModelCanvas | CompetitorAnalysis | PitchDeckOutline;
    let confidence: number;
    let title: string;

    // Log user action
    await storage.logUserAction({
      userId,
      action: "document_generation_started",
      targetType: "document",
      metadata: {
        documentType: request.documentType,
        businessIdea: request.businessIdea.substring(0, 100) + "...",
      },
    });

    switch (request.documentType) {
      case "business_model_canvas":
        const bmcResult = await generateBusinessModelCanvas({
          documentType: request.documentType,
          businessIdea: request.businessIdea,
          industry: request.additionalContext?.industry,
          targetMarket: request.additionalContext?.targetMarket,
          stage: request.additionalContext?.stage,
        });
        content = bmcResult.content;
        confidence = bmcResult.confidence;
        title = `Business Model Canvas - ${extractBusinessName(request.businessIdea)}`;
        break;

      case "competitor_analysis":
        const caResult = await generateCompetitorAnalysis({
          documentType: request.documentType,
          businessIdea: request.businessIdea,
          industry: request.additionalContext?.industry,
          targetMarket: request.additionalContext?.targetMarket,
          stage: request.additionalContext?.stage,
        });
        content = caResult.content;
        confidence = caResult.confidence;
        title = `Competitor Analysis - ${extractBusinessName(request.businessIdea)}`;
        break;

      case "pitch_deck_outline":
        const pdResult = await generatePitchDeckOutline({
          documentType: request.documentType,
          businessIdea: request.businessIdea,
          industry: request.additionalContext?.industry,
          targetMarket: request.additionalContext?.targetMarket,
          stage: request.additionalContext?.stage,
        });
        content = pdResult.content;
        confidence = pdResult.confidence;
        title = `Pitch Deck Outline - ${extractBusinessName(request.businessIdea)}`;
        break;

      default:
        throw new Error(`Unsupported document type: ${request.documentType}`);
    }

    // Save document to database
    const document = await storage.createDocument({
      documentType: request.documentType,
      title,
      content: content as any,
      businessIdea: request.businessIdea,
      additionalContext: request.additionalContext || null,
      confidence,
      status: "completed",
      userId,
    });

    // Log successful generation
    await storage.logUserAction({
      userId,
      action: "document_generation_completed",
      targetType: "document",
      targetId: document.id,
      metadata: {
        documentType: request.documentType,
        confidence,
        title,
      },
    });

    return {
      id: document.id,
      documentType: document.documentType,
      title: document.title,
      content,
      confidence,
      status: document.status || "completed",
      createdAt: document.createdAt,
    };
  } catch (error) {
    // Log failed generation
    await storage.logUserAction({
      userId,
      action: "document_generation_failed",
      targetType: "document",
      metadata: {
        documentType: request.documentType,
        error: error instanceof Error ? error.message : "Unknown error",
      },
    });

    console.error("Document generation failed:", error);
    throw error;
  }
}

function extractBusinessName(businessIdea: string): string {
  // Extract a reasonable business name from the idea
  const words = businessIdea.split(" ").slice(0, 5);
  let name = words.join(" ");
  
  // If the name is too long, take first 3 words
  if (name.length > 50) {
    name = words.slice(0, 3).join(" ");
  }
  
  // Clean up the name
  name = name.replace(/[^a-zA-Z0-9\s]/g, "").trim();
  
  return name || "Business Idea";
}

export async function getUserDocuments(userId: number) {
  return await storage.getUserDocuments(userId);
}

export async function getDocument(id: number) {
  return await storage.getDocument(id);
}

export async function updateDocument(id: number, updates: any) {
  return await storage.updateDocument(id, updates);
}

export async function deleteDocument(id: number) {
  return await storage.deleteDocument(id);
}
