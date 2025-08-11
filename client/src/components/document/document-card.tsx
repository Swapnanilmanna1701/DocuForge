import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { exportDocument } from "@/lib/document-export";
import { GeneratedDocument } from "@shared/schema";
import { motion } from "framer-motion";

interface DocumentCardProps {
  document: GeneratedDocument;
  onUpdate?: () => void;
}

export function DocumentCard({ document, onUpdate }: DocumentCardProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isExporting, setIsExporting] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/documents/${document.id}`);
    },
    onSuccess: () => {
      toast({
        title: "Document Deleted",
        description: "Your document has been successfully deleted.",
      });
      if (onUpdate) {
        onUpdate();
      }
    },
    onError: () => {
      toast({
        title: "Delete Failed",
        description: "There was an error deleting your document.",
        variant: "destructive",
      });
    },
  });

  const exportMutation = useMutation({
    mutationFn: async (format: "pdf" | "docx") => {
      const response = await apiRequest("GET", `/api/documents/${document.id}/export?format=${format}`);
      return response.json();
    },
    onSuccess: (data, format) => {
      toast({
        title: "Export Initiated",
        description: `Your document export in ${format.toUpperCase()} format has been initiated.`,
      });
      exportDocument(document, format);
      setIsExporting(false);
    },
    onError: () => {
      toast({
        title: "Export Failed",
        description: "There was an error exporting your document.",
        variant: "destructive",
      });
      setIsExporting(false);
    },
  });

  const getDocumentIcon = (type: string) => {
    switch (type) {
      case "business_model_canvas":
        return { icon: "fas fa-th-large", color: "doc-bmc" };
      case "competitor_analysis":
        return { icon: "fas fa-chart-bar", color: "doc-competitor" };
      case "pitch_deck_outline":
        return { icon: "fas fa-presentation", color: "doc-pitch" };
      default:
        return { icon: "fas fa-file-alt", color: "bg-gray-500" };
    }
  };

  const getDocumentTypeLabel = (type: string) => {
    return type.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase());
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return "Today";
    } else if (diffDays === 1) {
      return "Yesterday";
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const handleView = () => {
    setLocation(`/document/${document.id}`);
  };

  const handleExport = (format: "pdf" | "docx") => {
    setIsExporting(true);
    exportMutation.mutate(format);
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this document? This action cannot be undone.")) {
      deleteMutation.mutate();
    }
  };

  const docInfo = getDocumentIcon(document.documentType);

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      <Card className="glass glass-hover cursor-pointer group relative overflow-hidden" data-testid={`card-document-${document.id}`}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className={`w-12 h-12 ${docInfo.color} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
              <i className={`${docInfo.icon} text-white`} />
            </div>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="w-8 h-8 glass glass-hover"
                    data-testid={`button-menu-${document.id}`}
                  >
                    <i className="fas fa-ellipsis-v text-sm" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="glass border-border/20">
                  <DropdownMenuItem
                    onClick={handleView}
                    data-testid={`menu-view-${document.id}`}
                  >
                    <i className="fas fa-eye mr-2" />
                    View Document
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleExport("pdf")}
                    disabled={isExporting}
                    data-testid={`menu-export-pdf-${document.id}`}
                  >
                    <i className="fas fa-file-pdf mr-2" />
                    Export as PDF
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleExport("docx")}
                    disabled={isExporting}
                    data-testid={`menu-export-docx-${document.id}`}
                  >
                    <i className="fas fa-file-word mr-2" />
                    Export as DOCX
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={handleDelete}
                    disabled={deleteMutation.isPending}
                    className="text-destructive focus:text-destructive"
                    data-testid={`menu-delete-${document.id}`}
                  >
                    <i className="fas fa-trash mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div onClick={handleView} className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold mb-2 group-hover:text-primary transition-colors" data-testid={`text-title-${document.id}`}>
                {document.title}
              </h3>
              <p className="text-muted-foreground text-sm line-clamp-2" data-testid={`text-description-${document.id}`}>
                {document.businessIdea.length > 100
                  ? `${document.businessIdea.substring(0, 100)}...`
                  : document.businessIdea
                }
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Badge variant="secondary" className="capitalize" data-testid={`badge-type-${document.id}`}>
                  {getDocumentTypeLabel(document.documentType)}
                </Badge>
                {document.confidence && (
                  <Badge variant="outline" data-testid={`badge-confidence-${document.id}`}>
                    {document.confidence}%
                  </Badge>
                )}
              </div>
              <span className="text-xs text-muted-foreground" data-testid={`text-date-${document.id}`}>
                {formatDate(document.createdAt.toString())}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <Badge
                variant={document.status === "completed" ? "default" : "secondary"}
                className="capitalize"
                data-testid={`badge-status-${document.id}`}
              >
                {document.status}
              </Badge>
              <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-primary hover:text-primary/80"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleExport("pdf");
                  }}
                  disabled={isExporting}
                  data-testid={`button-export-pdf-${document.id}`}
                >
                  <i className="fas fa-download" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-primary hover:text-primary/80"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLocation(`/document/${document.id}`);
                  }}
                  data-testid={`button-view-${document.id}`}
                >
                  <i className="fas fa-external-link-alt" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>

        {/* Loading overlay */}
        {(deleteMutation.isPending || isExporting) && (
          <div className="absolute inset-0 bg-background/50 backdrop-blur-sm flex items-center justify-center">
            <div className="flex items-center space-x-2">
              <i className="fas fa-spinner fa-spin text-primary" />
              <span className="text-sm">
                {deleteMutation.isPending ? "Deleting..." : "Exporting..."}
              </span>
            </div>
          </div>
        )}
      </Card>
    </motion.div>
  );
}
