import { GoogleGenAI } from "@google/genai";
import { BusinessModelCanvas, CompetitorAnalysis, PitchDeckOutline } from "@shared/schema";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface DocumentGenerationRequest {
  documentType: "business_model_canvas" | "competitor_analysis" | "pitch_deck_outline";
  businessIdea: string;
  industry?: string;
  targetMarket?: string;
  stage?: string;
}

const BMC_PROMPT = `You are a senior business strategy consultant. Generate a comprehensive Business Model Canvas for the following business idea.

Business Idea: {businessIdea}
Industry: {industry}
Target Market: {targetMarket}
Stage: {stage}

Return a JSON object with the 9 BMC components. Each component should be an array of 3-5 specific, actionable items that are directly relevant to the business idea. Avoid generic statements.

Requirements:
- Items should be specific to this business, not generic
- Focus on practical implementation
- Consider the business stage and market context
- Ensure consistency across all sections
- Use professional business language
- Include relevant emojis to make it more engaging

Response format: Valid JSON only, no explanations.

JSON structure:
{
  "keyPartners": ["string"],
  "keyActivities": ["string"],
  "keyResources": ["string"],
  "valuePropositions": ["string"],
  "customerRelationships": ["string"],
  "channels": ["string"],
  "customerSegments": ["string"],
  "costStructure": ["string"],
  "revenueStreams": ["string"]
}`;

const COMPETITOR_ANALYSIS_PROMPT = `You are a market research expert. Conduct a comprehensive competitor analysis for the following business idea.

Business Idea: {businessIdea}
Industry: {industry}
Target Market: {targetMarket}
Stage: {stage}

Return a JSON object with detailed competitor analysis including direct and indirect competitors, competitive advantages, market gaps, and strategic recommendations.

Requirements:
- Identify 4-6 real or realistic competitors
- Provide specific strengths and weaknesses
- Include actionable recommendations
- Focus on market positioning and differentiation
- Use professional market research language
- Include relevant emojis for better readability

Response format: Valid JSON only, no explanations.

JSON structure:
{
  "competitors": [
    {
      "name": "string",
      "description": "string",
      "strengths": ["string"],
      "weaknesses": ["string"],
      "marketPosition": "string",
      "pricingModel": "string",
      "targetCustomers": ["string"]
    }
  ],
  "competitiveAdvantages": ["string"],
  "marketGaps": ["string"],
  "recommendations": ["string"]
}`;

const PITCH_DECK_PROMPT = `You are an expert pitch deck consultant who has helped raise millions in funding. Create a comprehensive pitch deck outline for the following business idea.

Business Idea: {businessIdea}
Industry: {industry}
Target Market: {targetMarket}
Stage: {stage}

Generate a 12-15 slide pitch deck outline that tells a compelling story and addresses investor concerns.

Requirements:
- Create a logical narrative flow
- Include specific talking points for each slide
- Provide actionable speaker notes
- Suggest relevant visuals and data points
- Focus on investment potential
- Use professional presentation language
- Include relevant emojis for impact

Response format: Valid JSON only, no explanations.

JSON structure:
{
  "slides": [
    {
      "title": "string",
      "type": "string",
      "keyPoints": ["string"],
      "speakerNotes": "string",
      "suggestedVisuals": ["string"]
    }
  ],
  "totalSlides": number,
  "estimatedDuration": "string"
}`;

function fillPromptTemplate(template: string, data: DocumentGenerationRequest): string {
  return template
    .replace(/\{businessIdea\}/g, data.businessIdea)
    .replace(/\{industry\}/g, data.industry || "General")
    .replace(/\{targetMarket\}/g, data.targetMarket || "General market")
    .replace(/\{stage\}/g, data.stage || "Early stage");
}

export async function generateBusinessModelCanvas(request: DocumentGenerationRequest): Promise<{ content: BusinessModelCanvas; confidence: number }> {
  try {
    const prompt = fillPromptTemplate(BMC_PROMPT, request);
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            keyPartners: { type: "array", items: { type: "string" } },
            keyActivities: { type: "array", items: { type: "string" } },
            keyResources: { type: "array", items: { type: "string" } },
            valuePropositions: { type: "array", items: { type: "string" } },
            customerRelationships: { type: "array", items: { type: "string" } },
            channels: { type: "array", items: { type: "string" } },
            customerSegments: { type: "array", items: { type: "string" } },
            costStructure: { type: "array", items: { type: "string" } },
            revenueStreams: { type: "array", items: { type: "string" } },
          },
          required: ["keyPartners", "keyActivities", "keyResources", "valuePropositions", "customerRelationships", "channels", "customerSegments", "costStructure", "revenueStreams"],
        },
      },
      contents: prompt,
    });

    const rawJson = response.text;
    if (!rawJson) {
      throw new Error("Empty response from Gemini API");
    }

    const content: BusinessModelCanvas = JSON.parse(rawJson);
    
    // Calculate confidence based on content completeness
    const totalItems = Object.values(content).flat().length;
    const confidence = Math.min(95, Math.max(60, totalItems * 3));

    return { content, confidence };
  } catch (error) {
    console.error("Error generating Business Model Canvas:", error);
    throw new Error(`Failed to generate Business Model Canvas: ${error}`);
  }
}

export async function generateCompetitorAnalysis(request: DocumentGenerationRequest): Promise<{ content: CompetitorAnalysis; confidence: number }> {
  try {
    const prompt = fillPromptTemplate(COMPETITOR_ANALYSIS_PROMPT, request);
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            competitors: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  description: { type: "string" },
                  strengths: { type: "array", items: { type: "string" } },
                  weaknesses: { type: "array", items: { type: "string" } },
                  marketPosition: { type: "string" },
                  pricingModel: { type: "string" },
                  targetCustomers: { type: "array", items: { type: "string" } },
                },
                required: ["name", "description", "strengths", "weaknesses", "marketPosition", "pricingModel", "targetCustomers"],
              },
            },
            competitiveAdvantages: { type: "array", items: { type: "string" } },
            marketGaps: { type: "array", items: { type: "string" } },
            recommendations: { type: "array", items: { type: "string" } },
          },
          required: ["competitors", "competitiveAdvantages", "marketGaps", "recommendations"],
        },
      },
      contents: prompt,
    });

    const rawJson = response.text;
    if (!rawJson) {
      throw new Error("Empty response from Gemini API");
    }

    const content: CompetitorAnalysis = JSON.parse(rawJson);
    
    // Calculate confidence based on analysis depth
    const competitorCount = content.competitors.length;
    const totalAnalysisPoints = content.competitiveAdvantages.length + content.marketGaps.length + content.recommendations.length;
    const confidence = Math.min(95, Math.max(60, (competitorCount * 10) + (totalAnalysisPoints * 2)));

    return { content, confidence };
  } catch (error) {
    console.error("Error generating Competitor Analysis:", error);
    throw new Error(`Failed to generate Competitor Analysis: ${error}`);
  }
}

export async function generatePitchDeckOutline(request: DocumentGenerationRequest): Promise<{ content: PitchDeckOutline; confidence: number }> {
  try {
    const prompt = fillPromptTemplate(PITCH_DECK_PROMPT, request);
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            slides: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  type: { type: "string" },
                  keyPoints: { type: "array", items: { type: "string" } },
                  speakerNotes: { type: "string" },
                  suggestedVisuals: { type: "array", items: { type: "string" } },
                },
                required: ["title", "type", "keyPoints", "speakerNotes", "suggestedVisuals"],
              },
            },
            totalSlides: { type: "number" },
            estimatedDuration: { type: "string" },
          },
          required: ["slides", "totalSlides", "estimatedDuration"],
        },
      },
      contents: prompt,
    });

    const rawJson = response.text;
    if (!rawJson) {
      throw new Error("Empty response from Gemini API");
    }

    const content: PitchDeckOutline = JSON.parse(rawJson);
    
    // Calculate confidence based on slide quality
    const slideCount = content.slides.length;
    const totalKeyPoints = content.slides.reduce((acc, slide) => acc + slide.keyPoints.length, 0);
    const confidence = Math.min(95, Math.max(70, (slideCount * 5) + (totalKeyPoints * 1.5)));

    return { content, confidence };
  } catch (error) {
    console.error("Error generating Pitch Deck Outline:", error);
    throw new Error(`Failed to generate Pitch Deck Outline: ${error}`);
  }
}
