import { useEffect, useState } from "react";
import { useLocation, useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DocumentEditor } from "@/components/document/document-editor";
import { Navbar } from "@/components/layout/navbar";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { exportDocument } from "@/lib/document-export";
import { GeneratedDocument, BusinessModelCanvas, CompetitorAnalysis, PitchDeckOutline } from "@shared/schema";

export default function DocumentViewer() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);

  // Redirect to landing if not logged in
  useEffect(() => {
    if (!user) {
      setLocation("/");
    }
  }, [user, setLocation]);

  const {
    data: document,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["/api/documents", id],
    enabled: !!user && !!id,
  });

  const exportMutation = useMutation({
    mutationFn: async (format: "pdf" | "docx") => {
      const response = await apiRequest("GET", `/api/documents/${id}/export?format=${format}`);
      return response.json();
    },
    onSuccess: (data, format) => {
      toast({
        title: "Export Initiated",
        description: `Your document export in ${format.toUpperCase()} format has been initiated.`,
      });
      // Here you would typically trigger the actual file download
      if (document) {
        exportDocument(document as GeneratedDocument, format);
      }
    },
    onError: () => {
      toast({
        title: "Export Failed",
        description: "There was an error exporting your document. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/documents/${id}`);
    },
    onSuccess: () => {
      toast({
        title: "Document Deleted",
        description: "Your document has been successfully deleted.",
      });
      setLocation("/dashboard");
    },
    onError: () => {
      toast({
        title: "Delete Failed",
        description: "There was an error deleting your document. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  const handleExport = (format: "pdf" | "docx") => {
    exportMutation.mutate(format);
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this document? This action cannot be undone.")) {
      deleteMutation.mutate();
    }
  };

  if (!user) {
    return null; // Will redirect
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="fixed inset-0 grid-pattern pointer-events-none" />
        <Navbar user={user} onLogout={handleLogout} showUserMenu />
        <div className="pt-32 pb-20 px-6">
          <div className="max-w-6xl mx-auto">
            <Skeleton className="h-12 w-64 mb-8" />
            <Card className="glass">
              <CardHeader>
                <Skeleton className="h-8 w-48" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-96 w-full" />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (error || !document) {
    return (
      <div className="min-h-screen bg-background">
        <div className="fixed inset-0 grid-pattern pointer-events-none" />
        <Navbar user={user} onLogout={handleLogout} showUserMenu />
        <div className="pt-32 pb-20 px-6">
          <div className="max-w-6xl mx-auto">
            <Card className="glass">
              <CardContent className="p-12 text-center">
                <i className="fas fa-file-excel text-6xl text-destructive mb-6" />
                <h2 className="text-2xl font-bold mb-4">Document Not Found</h2>
                <p className="text-muted-foreground mb-6">
                  The document you're looking for doesn't exist or you don't have permission to view it.
                </p>
                <Button onClick={() => setLocation("/dashboard")} data-testid="button-back-to-dashboard">
                  <i className="fas fa-arrow-left mr-2" />
                  Back to Dashboard
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  const documentData = document as GeneratedDocument;

  return (
    <div className="min-h-screen bg-background">
      {/* Background Grid Pattern */}
      <div className="fixed inset-0 grid-pattern pointer-events-none" />

      <Navbar user={user} onLogout={handleLogout} showUserMenu />

      <div className="pt-32 pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          {/* Document Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8"
          >
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <div>
                <Button
                  variant="ghost"
                  onClick={() => setLocation("/dashboard")}
                  className="mb-4"
                  data-testid="button-back"
                >
                  <i className="fas fa-arrow-left mr-2" />
                  Back to Dashboard
                </Button>
                <h1 className="text-4xl font-bold mb-2">{documentData.title}</h1>
                <div className="flex items-center gap-4">
                  <Badge variant="secondary" className="capitalize">
                    {documentData.documentType.replace(/_/g, " ")}
                  </Badge>
                  <Badge variant="outline">
                    {documentData.confidence}% Confidence
                  </Badge>
                  <span className="text-muted-foreground">
                    Created {new Date(documentData.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsEditing(!isEditing)}
                  className="glass"
                  data-testid="button-edit"
                >
                  <i className={`fas ${isEditing ? "fa-eye" : "fa-edit"} mr-2`} />
                  {isEditing ? "View" : "Edit"}
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => handleExport("pdf")}
                  disabled={exportMutation.isPending}
                  className="glass"
                  data-testid="button-export-pdf"
                >
                  <i className="fas fa-file-pdf mr-2" />
                  {exportMutation.isPending ? "Exporting..." : "PDF"}
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => handleExport("docx")}
                  disabled={exportMutation.isPending}
                  className="glass"
                  data-testid="button-export-docx"
                >
                  <i className="fas fa-file-word mr-2" />
                  DOCX
                </Button>
                
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}
                  data-testid="button-delete"
                >
                  <i className="fas fa-trash mr-2" />
                  {deleteMutation.isPending ? "Deleting..." : "Delete"}
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Document Content */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <Card className="glass">
              <CardContent className="p-8">
                {isEditing ? (
                  <DocumentEditor
                    document={documentData}
                    onSave={(updatedDocument) => {
                      refetch();
                      setIsEditing(false);
                      toast({
                        title: "Document Updated",
                        description: "Your changes have been saved successfully.",
                      });
                    }}
                    onCancel={() => setIsEditing(false)}
                  />
                ) : (
                  <DocumentVisualization document={documentData} />
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function DocumentVisualization({ document }: { document: GeneratedDocument }) {
  const renderContent = () => {
    switch (document.documentType) {
      case "business_model_canvas":
        return <BusinessModelCanvasView content={document.content as BusinessModelCanvas} />;
      case "competitor_analysis":
        return <CompetitorAnalysisView content={document.content as CompetitorAnalysis} />;
      case "pitch_deck_outline":
        return <PitchDeckOutlineView content={document.content as PitchDeckOutline} />;
      default:
        return <div>Unsupported document type</div>;
    }
  };

  return (
    <div className="space-y-8">
      {/* Business Idea Context */}
      <Card className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20">
        <CardHeader>
          <CardTitle className="flex items-center">
            <i className="fas fa-lightbulb mr-2 text-amber-500" />
            Business Idea
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-lg">{document.businessIdea}</p>
          {document.additionalContext && (
            <div className="mt-4 flex flex-wrap gap-4">
              {Object.entries(document.additionalContext as Record<string, any>)
                .filter(([, value]) => value)
                .map(([key, value]) => (
                  <Badge key={key} variant="secondary" className="capitalize">
                    {key}: {String(value)}
                  </Badge>
                ))
              }
            </div>
          )}
        </CardContent>
      </Card>

      {/* Document Content */}
      {renderContent()}
    </div>
  );
}

function BusinessModelCanvasView({ content }: { content: BusinessModelCanvas }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Object.entries(content).map(([key, value]) => (
        <Card key={key} className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20">
          <CardHeader>
            <CardTitle className="text-lg capitalize flex items-center">
              <i className="fas fa-th-large mr-2 text-blue-500" />
              {key.replace(/([A-Z])/g, " $1").trim()}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {(value as string[]).map((item, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function CompetitorAnalysisView({ content }: { content: CompetitorAnalysis }) {
  return (
    <Tabs defaultValue="competitors" className="space-y-6">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="competitors">Competitors</TabsTrigger>
        <TabsTrigger value="advantages">Advantages</TabsTrigger>
        <TabsTrigger value="gaps">Market Gaps</TabsTrigger>
        <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
      </TabsList>

      <TabsContent value="competitors" className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {content.competitors.map((competitor, index) => (
            <Card key={index} className="bg-gradient-to-br from-green-50 to-teal-50 dark:from-green-950/20 dark:to-teal-950/20">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <i className="fas fa-building mr-2 text-green-500" />
                  {competitor.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>{competitor.description}</p>
                
                <div>
                  <h4 className="font-semibold mb-2 text-green-600">Strengths</h4>
                  <ul className="text-sm space-y-1">
                    {competitor.strengths.map((strength, i) => (
                      <li key={i} className="flex items-start">
                        <span className="text-green-500 mr-2">+</span>
                        {strength}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2 text-red-600">Weaknesses</h4>
                  <ul className="text-sm space-y-1">
                    {competitor.weaknesses.map((weakness, i) => (
                      <li key={i} className="flex items-start">
                        <span className="text-red-500 mr-2">-</span>
                        {weakness}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 gap-2 text-sm">
                  <div>
                    <span className="font-semibold">Position:</span> {competitor.marketPosition}
                  </div>
                  <div>
                    <span className="font-semibold">Pricing:</span> {competitor.pricingModel}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </TabsContent>

      <TabsContent value="advantages" className="space-y-4">
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20">
          <CardHeader>
            <CardTitle className="flex items-center">
              <i className="fas fa-star mr-2 text-blue-500" />
              Competitive Advantages
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {content.competitiveAdvantages.map((advantage, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-blue-500 mr-2">★</span>
                  <span>{advantage}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="gaps" className="space-y-4">
        <Card className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20">
          <CardHeader>
            <CardTitle className="flex items-center">
              <i className="fas fa-search mr-2 text-purple-500" />
              Market Gaps
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {content.marketGaps.map((gap, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-purple-500 mr-2">◆</span>
                  <span>{gap}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="recommendations" className="space-y-4">
        <Card className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20">
          <CardHeader>
            <CardTitle className="flex items-center">
              <i className="fas fa-lightbulb mr-2 text-orange-500" />
              Strategic Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {content.recommendations.map((recommendation, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-orange-500 mr-2">→</span>
                  <span>{recommendation}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}

function PitchDeckOutlineView({ content }: { content: PitchDeckOutline }) {
  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div>
              <i className="fas fa-presentation mr-2 text-orange-500" />
              Pitch Deck Overview
            </div>
            <Badge variant="secondary">
              {content.totalSlides} slides · {content.estimatedDuration}
            </Badge>
          </CardTitle>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 gap-4">
        {content.slides.map((slide, index) => (
          <Card key={index} className="bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-950/20 dark:to-orange-950/20">
            <CardHeader>
              <CardTitle className="flex items-center">
                <span className="w-8 h-8 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3">
                  {index + 1}
                </span>
                {slide.title}
                <Badge variant="outline" className="ml-auto capitalize">
                  {slide.type}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Key Points</h4>
                <ul className="space-y-1">
                  {slide.keyPoints.map((point, i) => (
                    <li key={i} className="flex items-start">
                      <span className="text-orange-500 mr-2">•</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {slide.speakerNotes && (
                <div>
                  <h4 className="font-semibold mb-2">Speaker Notes</h4>
                  <p className="text-muted-foreground italic">{slide.speakerNotes}</p>
                </div>
              )}

              {slide.suggestedVisuals.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2">Suggested Visuals</h4>
                  <div className="flex flex-wrap gap-2">
                    {slide.suggestedVisuals.map((visual, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">
                        {visual}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
