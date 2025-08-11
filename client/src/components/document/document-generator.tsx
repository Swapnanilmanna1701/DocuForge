import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { generateDocumentSchema, type GenerateDocumentRequest, type BusinessModelCanvas, type CompetitorAnalysis, type PitchDeckOutline } from "@shared/schema";

interface DocumentGeneratorProps {
  preview?: boolean;
  onSuccess?: () => void;
}

export function DocumentGenerator({ preview = false, onSuccess }: DocumentGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedDocument, setGeneratedDocument] = useState<any>(null);
  const [progress, setProgress] = useState(0);
  const { toast } = useToast();
  const { user } = useAuth();

  const form = useForm<GenerateDocumentRequest>({
    resolver: zodResolver(generateDocumentSchema),
    defaultValues: {
      documentType: "business_model_canvas",
      businessIdea: "",
      additionalContext: {
        industry: "",
        targetMarket: "",
        stage: "",
      },
    },
  });

  const generateMutation = useMutation({
    mutationFn: async (data: GenerateDocumentRequest) => {
      if (!user && !preview) {
        throw new Error("Authentication required");
      }

      if (preview) {
        // For preview mode, return mock data
        return generatePreviewDocument(data);
      }

      const response = await apiRequest("POST", "/api/documents/generate", data);
      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedDocument(data.data || data);
      setProgress(100);
      toast({
        title: "Document Generated Successfully! 🎉",
        description: `Your ${form.getValues("documentType").replace(/_/g, " ")} has been created.`,
      });
      if (onSuccess) {
        onSuccess();
      }
    },
    onError: (error) => {
      setProgress(0);
      toast({
        title: "Generation Failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
    onMutate: () => {
      setIsGenerating(true);
      setProgress(20);
      setGeneratedDocument(null);
    },
    onSettled: () => {
      setIsGenerating(false);
    },
  });

  // Simulate progress during generation
  useState(() => {
    if (isGenerating) {
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            clearInterval(interval);
            return prev;
          }
          return prev + Math.random() * 15;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  });

  const handleSubmit = (data: GenerateDocumentRequest) => {
    generateMutation.mutate(data);
  };

  const documentTypes = [
    {
      value: "business_model_canvas",
      label: "Business Model Canvas",
      description: "9-component framework for business strategy",
      icon: "fas fa-th-large",
      color: "doc-bmc",
    },
    {
      value: "competitor_analysis",
      label: "Competitor Analysis",
      description: "Comprehensive market and competitor research",
      icon: "fas fa-chart-bar",
      color: "doc-competitor",
    },
    {
      value: "pitch_deck_outline",
      label: "Pitch Deck Outline",
      description: "Investor-ready presentation structure",
      icon: "fas fa-presentation",
      color: "doc-pitch",
    },
  ];

  const selectedDocType = documentTypes.find(dt => dt.value === form.watch("documentType"));

  return (
    <div className="space-y-8" id="document-generator">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <Card className="glass h-fit">
          <CardHeader>
            <CardTitle className="flex items-center">
              <i className="fas fa-edit mr-3 text-primary" />
              {preview ? "Try Document Generation" : "Describe Your Business Idea"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="documentType">Document Type</Label>
                <Select
                  value={form.watch("documentType")}
                  onValueChange={(value) => form.setValue("documentType", value as any)}
                  disabled={isGenerating}
                >
                  <SelectTrigger className="glass border-border/20" data-testid="select-document-type">
                    <SelectValue placeholder="Select document type" />
                  </SelectTrigger>
                  <SelectContent className="glass border-border/20">
                    {documentTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 ${type.color} rounded-lg flex items-center justify-center`}>
                            <i className={`${type.icon} text-white text-xs`} />
                          </div>
                          <div>
                            <div className="font-semibold">{type.label}</div>
                            <div className="text-xs text-muted-foreground">{type.description}</div>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.formState.errors.documentType && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.documentType.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="businessIdea">Business Description</Label>
                <Textarea
                  id="businessIdea"
                  {...form.register("businessIdea")}
                  className="glass border-border/20 min-h-32 custom-scrollbar"
                  placeholder="Describe your business idea, target market, and key value propositions..."
                  disabled={isGenerating}
                  data-testid="textarea-business-idea"
                />
                {form.formState.errors.businessIdea && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.businessIdea.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="industry">Industry (Optional)</Label>
                  <Input
                    id="industry"
                    {...form.register("additionalContext.industry")}
                    className="glass border-border/20"
                    placeholder="e.g., E-commerce, SaaS"
                    disabled={isGenerating}
                    data-testid="input-industry"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="targetMarket">Target Market (Optional)</Label>
                  <Input
                    id="targetMarket"
                    {...form.register("additionalContext.targetMarket")}
                    className="glass border-border/20"
                    placeholder="e.g., Small businesses"
                    disabled={isGenerating}
                    data-testid="input-target-market"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="stage">Business Stage (Optional)</Label>
                <Input
                  id="stage"
                  {...form.register("additionalContext.stage")}
                  className="glass border-border/20"
                  placeholder="e.g., Early stage, Growth"
                  disabled={isGenerating}
                  data-testid="input-stage"
                />
              </div>

              {isGenerating && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Generating document...</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} className="w-full" />
                </div>
              )}

              <Button
                type="submit"
                className="w-full gradient-amber-orange hover:shadow-2xl transition-all text-white"
                disabled={isGenerating || (!user && !preview)}
                data-testid="button-generate"
              >
                {isGenerating ? (
                  <>
                    <i className="fas fa-spinner fa-spin mr-2" />
                    Generating...
                  </>
                ) : (
                  <>
                    <i className="fas fa-magic mr-2" />
                    Generate Document
                  </>
                )}
              </Button>

              {!user && !preview && (
                <p className="text-sm text-muted-foreground text-center">
                  Please sign in to generate documents
                </p>
              )}
            </form>
          </CardContent>
        </Card>

        {/* Preview Section */}
        <Card className="glass h-fit">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <i className="fas fa-eye mr-3 text-primary" />
                Generated Preview
              </div>
              {selectedDocType && (
                <Badge variant="secondary" className="capitalize">
                  {selectedDocType.label}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="glass rounded-2xl p-6 min-h-96 custom-scrollbar overflow-y-auto max-h-96">
              <AnimatePresence mode="wait">
                {generatedDocument ? (
                  <motion.div
                    key="document"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <DocumentPreview document={generatedDocument} />
                  </motion.div>
                ) : isGenerating ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center h-full space-y-4"
                  >
                    <div className="animate-spin">
                      <i className="fas fa-cog text-4xl text-primary" />
                    </div>
                    <div className="text-center">
                      <p className="font-semibold">AI is working on your document...</p>
                      <p className="text-sm text-muted-foreground">This may take 30-60 seconds</p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center h-full space-y-4 text-center"
                  >
                    <i className="fas fa-file-alt text-6xl text-muted-foreground/50" />
                    <div>
                      <p className="font-semibold text-muted-foreground">Preview will appear here</p>
                      <p className="text-sm text-muted-foreground">
                        Fill out the form and click generate to see your document
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {generatedDocument && (
              <div className="flex justify-between items-center pt-4 border-t border-border/20 mt-4">
                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    className="gradient-amber-orange text-white"
                    onClick={() => {
                      // In real implementation, this would trigger PDF export
                      toast({
                        title: "Export Feature",
                        description: "PDF export is available in the full document viewer.",
                      });
                    }}
                    data-testid="button-export-pdf"
                  >
                    <i className="fas fa-download mr-1" /> PDF
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="glass"
                    onClick={() => {
                      // In real implementation, this would trigger DOCX export
                      toast({
                        title: "Export Feature",
                        description: "DOCX export is available in the full document viewer.",
                      });
                    }}
                    data-testid="button-export-docx"
                  >
                    <i className="fas fa-file-word mr-1" /> DOCX
                  </Button>
                </div>
                {!preview && generatedDocument.id && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="glass"
                    onClick={() => window.open(`/document/${generatedDocument.id}`, '_blank')}
                    data-testid="button-view-full"
                  >
                    <i className="fas fa-external-link-alt mr-1" /> View Full
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DocumentPreview({ document }: { document: any }) {
  const renderContent = () => {
    if (!document.content) return null;

    switch (document.documentType) {
      case "business_model_canvas":
        return <BMCPreview content={document.content as BusinessModelCanvas} />;
      case "competitor_analysis":
        return <CompetitorPreview content={document.content as CompetitorAnalysis} />;
      case "pitch_deck_outline":
        return <PitchDeckPreview content={document.content as PitchDeckOutline} />;
      default:
        return <div>Document type not supported</div>;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{document.title}</h3>
        {document.confidence && (
          <Badge variant="outline">
            {document.confidence}% Confidence
          </Badge>
        )}
      </div>
      {renderContent()}
    </div>
  );
}

function BMCPreview({ content }: { content: BusinessModelCanvas }) {
  const sections = [
    { key: "keyPartners", label: "Key Partners", color: "bg-blue-100 dark:bg-blue-900/20" },
    { key: "keyActivities", label: "Key Activities", color: "bg-green-100 dark:bg-green-900/20" },
    { key: "keyResources", label: "Key Resources", color: "bg-purple-100 dark:bg-purple-900/20" },
    { key: "valuePropositions", label: "Value Propositions", color: "bg-orange-100 dark:bg-orange-900/20" },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 text-sm">
      {sections.map((section) => (
        <div key={section.key} className={`p-3 ${section.color} rounded-lg`}>
          <div className="font-semibold mb-1">{section.label}</div>
          <ul className="space-y-1">
            {(content[section.key as keyof BusinessModelCanvas] as string[]).slice(0, 2).map((item, i) => (
              <li key={i} className="text-xs">• {item}</li>
            ))}
            {(content[section.key as keyof BusinessModelCanvas] as string[]).length > 2 && (
              <li className="text-xs text-muted-foreground">
                +{(content[section.key as keyof BusinessModelCanvas] as string[]).length - 2} more...
              </li>
            )}
          </ul>
        </div>
      ))}
    </div>
  );
}

function CompetitorPreview({ content }: { content: CompetitorAnalysis }) {
  return (
    <div className="space-y-4 text-sm">
      <div>
        <h4 className="font-semibold mb-2">Top Competitors</h4>
        <div className="space-y-2">
          {content.competitors.slice(0, 2).map((competitor, i) => (
            <div key={i} className="p-3 bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-950/20 dark:to-teal-950/20 rounded-lg">
              <div className="font-semibold">{competitor.name}</div>
              <p className="text-xs text-muted-foreground">{competitor.description.substring(0, 100)}...</p>
            </div>
          ))}
          {content.competitors.length > 2 && (
            <p className="text-xs text-muted-foreground text-center">
              +{content.competitors.length - 2} more competitors analyzed
            </p>
          )}
        </div>
      </div>
      <div>
        <h4 className="font-semibold mb-2">Key Advantages</h4>
        <ul className="space-y-1">
          {content.competitiveAdvantages.slice(0, 3).map((advantage, i) => (
            <li key={i} className="text-xs flex items-start">
              <span className="text-green-500 mr-2">★</span>
              {advantage}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function PitchDeckPreview({ content }: { content: PitchDeckOutline }) {
  return (
    <div className="space-y-4 text-sm">
      <div className="flex items-center justify-between">
        <div>
          <span className="font-semibold">{content.totalSlides} slides</span>
          <span className="text-muted-foreground ml-2">• {content.estimatedDuration}</span>
        </div>
      </div>
      <div className="space-y-2">
        {content.slides.slice(0, 4).map((slide, i) => (
          <div key={i} className="flex items-center space-x-3 p-2 bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-950/20 dark:to-orange-950/20 rounded-lg">
            <span className="w-6 h-6 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
              {i + 1}
            </span>
            <div className="flex-1">
              <div className="font-semibold text-sm">{slide.title}</div>
              <div className="text-xs text-muted-foreground capitalize">{slide.type}</div>
            </div>
          </div>
        ))}
        {content.slides.length > 4 && (
          <p className="text-xs text-muted-foreground text-center">
            +{content.slides.length - 4} more slides
          </p>
        )}
      </div>
    </div>
  );
}

function generatePreviewDocument(request: GenerateDocumentRequest) {
  // This generates preview data for demonstration purposes
  const baseTitle = request.businessIdea.split(" ").slice(0, 3).join(" ");
  
  switch (request.documentType) {
    case "business_model_canvas":
      return {
        title: `Business Model Canvas - ${baseTitle}`,
        documentType: "business_model_canvas",
        confidence: 87,
        content: {
          keyPartners: [
            "Technology partners for platform development",
            "Content creators and influencers",
            "Payment processing partners"
          ],
          keyActivities: [
            "Platform development and maintenance",
            "User acquisition and retention",
            "Content moderation and quality control"
          ],
          keyResources: [
            "Technology infrastructure",
            "User data and analytics",
            "Brand and reputation"
          ],
          valuePropositions: [
            "Streamlined user experience",
            "Cost-effective solution",
            "24/7 availability and support"
          ]
        }
      };
    case "competitor_analysis":
      return {
        title: `Competitor Analysis - ${baseTitle}`,
        documentType: "competitor_analysis",
        confidence: 82,
        content: {
          competitors: [
            {
              name: "Market Leader Co",
              description: "Established player with strong market presence",
              strengths: ["Brand recognition", "Large user base"],
              weaknesses: ["High pricing", "Limited innovation"],
              marketPosition: "Market Leader",
              pricingModel: "Premium pricing",
              targetCustomers: ["Enterprise clients"]
            }
          ],
          competitiveAdvantages: [
            "More affordable pricing strategy",
            "Better user experience design",
            "Faster customer support response"
          ],
          marketGaps: ["Underserved small business segment"],
          recommendations: ["Focus on SMB market penetration"]
        }
      };
    case "pitch_deck_outline":
      return {
        title: `Pitch Deck Outline - ${baseTitle}`,
        documentType: "pitch_deck_outline",
        confidence: 90,
        content: {
          slides: [
            {
              title: "Problem Statement",
              type: "problem",
              keyPoints: ["Market pain points", "Current solution limitations"],
              speakerNotes: "Emphasize the urgency of the problem",
              suggestedVisuals: ["Problem statistics", "User pain point icons"]
            },
            {
              title: "Solution Overview",
              type: "solution",
              keyPoints: ["Unique approach", "Key benefits"],
              speakerNotes: "Connect solution directly to problem",
              suggestedVisuals: ["Solution diagram", "Before/after comparison"]
            }
          ],
          totalSlides: 12,
          estimatedDuration: "10-12 minutes"
        }
      };
    default:
      return null;
  }
}
