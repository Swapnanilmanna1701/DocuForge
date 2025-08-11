import { useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { GeneratedDocument, BusinessModelCanvas, CompetitorAnalysis, PitchDeckOutline } from "@shared/schema";

interface DocumentEditorProps {
  document: GeneratedDocument;
  onSave: (document: GeneratedDocument) => void;
  onCancel: () => void;
}

export function DocumentEditor({ document, onSave, onCancel }: DocumentEditorProps) {
  const [isDirty, setIsDirty] = useState(false);
  const { toast } = useToast();

  const form = useForm({
    defaultValues: {
      title: document.title,
      businessIdea: document.businessIdea,
      content: document.content,
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("PUT", `/api/documents/${document.id}`, data);
      return response.json();
    },
    onSuccess: (data) => {
      onSave(data.data);
    },
    onError: () => {
      toast({
        title: "Save Failed",
        description: "There was an error saving your changes.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    const formData = form.getValues();
    saveMutation.mutate(formData);
  };

  const handleFieldChange = () => {
    if (!isDirty) {
      setIsDirty(true);
    }
  };

  const renderContentEditor = () => {
    switch (document.documentType) {
      case "business_model_canvas":
        return <BMCEditor content={document.content as BusinessModelCanvas} form={form} onChange={handleFieldChange} />;
      case "competitor_analysis":
        return <CompetitorEditor content={document.content as CompetitorAnalysis} form={form} onChange={handleFieldChange} />;
      case "pitch_deck_outline":
        return <PitchDeckEditor content={document.content as PitchDeckOutline} form={form} onChange={handleFieldChange} />;
      default:
        return <div>Editor not available for this document type</div>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold">Edit Document</h3>
          <p className="text-muted-foreground">Make changes to your generated document</p>
        </div>
        <div className="flex items-center space-x-2">
          {isDirty && <Badge variant="secondary">Unsaved changes</Badge>}
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={saveMutation.isPending}
            data-testid="button-cancel-edit"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={saveMutation.isPending || !isDirty}
            data-testid="button-save-changes"
          >
            {saveMutation.isPending ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2" />
                Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </div>
      </div>

      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle>Document Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              {...form.register("title")}
              onChange={(e) => {
                form.setValue("title", e.target.value);
                handleFieldChange();
              }}
              data-testid="input-edit-title"
            />
          </div>
          <div>
            <Label htmlFor="businessIdea">Business Idea</Label>
            <Textarea
              id="businessIdea"
              {...form.register("businessIdea")}
              onChange={(e) => {
                form.setValue("businessIdea", e.target.value);
                handleFieldChange();
              }}
              className="min-h-24"
              data-testid="textarea-edit-business-idea"
            />
          </div>
        </CardContent>
      </Card>

      {/* Content Editor */}
      <Card>
        <CardHeader>
          <CardTitle>Document Content</CardTitle>
        </CardHeader>
        <CardContent>
          {renderContentEditor()}
        </CardContent>
      </Card>
    </div>
  );
}

function BMCEditor({ content, form, onChange }: { content: BusinessModelCanvas; form: any; onChange: () => void }) {
  const sections = [
    { key: "keyPartners", label: "Key Partners", description: "Who are your key partners and suppliers?" },
    { key: "keyActivities", label: "Key Activities", description: "What key activities does your value proposition require?" },
    { key: "keyResources", label: "Key Resources", description: "What key resources does your value proposition require?" },
    { key: "valuePropositions", label: "Value Propositions", description: "What value do you deliver to customers?" },
    { key: "customerRelationships", label: "Customer Relationships", description: "What type of relationship do you establish?" },
    { key: "channels", label: "Channels", description: "Through which channels do you reach customers?" },
    { key: "customerSegments", label: "Customer Segments", description: "For whom are you creating value?" },
    { key: "costStructure", label: "Cost Structure", description: "What are the most important costs?" },
    { key: "revenueStreams", label: "Revenue Streams", description: "For what value are customers willing to pay?" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {sections.map((section) => (
        <div key={section.key} className="space-y-2">
          <div>
            <Label className="font-semibold">{section.label}</Label>
            <p className="text-sm text-muted-foreground">{section.description}</p>
          </div>
          <div className="space-y-2">
            {(content[section.key as keyof BusinessModelCanvas] as string[]).map((item, index) => (
              <Textarea
                key={index}
                value={item}
                onChange={(e) => {
                  const newContent = { ...content };
                  const items = [...(newContent[section.key as keyof BusinessModelCanvas] as string[])];
                  items[index] = e.target.value;
                  newContent[section.key as keyof BusinessModelCanvas] = items as any;
                  form.setValue("content", newContent);
                  onChange();
                }}
                className="min-h-16 text-sm"
                data-testid={`textarea-${section.key}-${index}`}
              />
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const newContent = { ...content };
                const items = [...(newContent[section.key as keyof BusinessModelCanvas] as string[])];
                items.push("");
                newContent[section.key as keyof BusinessModelCanvas] = items as any;
                form.setValue("content", newContent);
                onChange();
              }}
              data-testid={`button-add-${section.key}`}
            >
              <i className="fas fa-plus mr-1" />
              Add Item
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

function CompetitorEditor({ content, form, onChange }: { content: CompetitorAnalysis; form: any; onChange: () => void }) {
  return (
    <Tabs defaultValue="competitors" className="space-y-4">
      <TabsList>
        <TabsTrigger value="competitors">Competitors</TabsTrigger>
        <TabsTrigger value="advantages">Advantages</TabsTrigger>
        <TabsTrigger value="gaps">Market Gaps</TabsTrigger>
        <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
      </TabsList>

      <TabsContent value="competitors" className="space-y-4">
        {content.competitors.map((competitor, index) => (
          <Card key={index}>
            <CardHeader>
              <CardTitle className="text-lg">Competitor {index + 1}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Company Name</Label>
                <Input
                  value={competitor.name}
                  onChange={(e) => {
                    const newContent = { ...content };
                    newContent.competitors[index].name = e.target.value;
                    form.setValue("content", newContent);
                    onChange();
                  }}
                  data-testid={`input-competitor-name-${index}`}
                />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea
                  value={competitor.description}
                  onChange={(e) => {
                    const newContent = { ...content };
                    newContent.competitors[index].description = e.target.value;
                    form.setValue("content", newContent);
                    onChange();
                  }}
                  data-testid={`textarea-competitor-description-${index}`}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Strengths</Label>
                  {competitor.strengths.map((strength, sIndex) => (
                    <Input
                      key={sIndex}
                      value={strength}
                      onChange={(e) => {
                        const newContent = { ...content };
                        newContent.competitors[index].strengths[sIndex] = e.target.value;
                        form.setValue("content", newContent);
                        onChange();
                      }}
                      className="mb-2"
                      data-testid={`input-competitor-strength-${index}-${sIndex}`}
                    />
                  ))}
                </div>
                <div>
                  <Label>Weaknesses</Label>
                  {competitor.weaknesses.map((weakness, wIndex) => (
                    <Input
                      key={wIndex}
                      value={weakness}
                      onChange={(e) => {
                        const newContent = { ...content };
                        newContent.competitors[index].weaknesses[wIndex] = e.target.value;
                        form.setValue("content", newContent);
                        onChange();
                      }}
                      className="mb-2"
                      data-testid={`input-competitor-weakness-${index}-${wIndex}`}
                    />
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </TabsContent>

      <TabsContent value="advantages" className="space-y-4">
        <div>
          <Label>Competitive Advantages</Label>
          {content.competitiveAdvantages.map((advantage, index) => (
            <Textarea
              key={index}
              value={advantage}
              onChange={(e) => {
                const newContent = { ...content };
                newContent.competitiveAdvantages[index] = e.target.value;
                form.setValue("content", newContent);
                onChange();
              }}
              className="mb-2"
              data-testid={`textarea-advantage-${index}`}
            />
          ))}
        </div>
      </TabsContent>

      <TabsContent value="gaps" className="space-y-4">
        <div>
          <Label>Market Gaps</Label>
          {content.marketGaps.map((gap, index) => (
            <Textarea
              key={index}
              value={gap}
              onChange={(e) => {
                const newContent = { ...content };
                newContent.marketGaps[index] = e.target.value;
                form.setValue("content", newContent);
                onChange();
              }}
              className="mb-2"
              data-testid={`textarea-gap-${index}`}
            />
          ))}
        </div>
      </TabsContent>

      <TabsContent value="recommendations" className="space-y-4">
        <div>
          <Label>Strategic Recommendations</Label>
          {content.recommendations.map((recommendation, index) => (
            <Textarea
              key={index}
              value={recommendation}
              onChange={(e) => {
                const newContent = { ...content };
                newContent.recommendations[index] = e.target.value;
                form.setValue("content", newContent);
                onChange();
              }}
              className="mb-2"
              data-testid={`textarea-recommendation-${index}`}
            />
          ))}
        </div>
      </TabsContent>
    </Tabs>
  );
}

function PitchDeckEditor({ content, form, onChange }: { content: PitchDeckOutline; form: any; onChange: () => void }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Total Slides</Label>
          <Input
            type="number"
            value={content.totalSlides}
            onChange={(e) => {
              const newContent = { ...content };
              newContent.totalSlides = parseInt(e.target.value) || 0;
              form.setValue("content", newContent);
              onChange();
            }}
            data-testid="input-total-slides"
          />
        </div>
        <div>
          <Label>Estimated Duration</Label>
          <Input
            value={content.estimatedDuration}
            onChange={(e) => {
              const newContent = { ...content };
              newContent.estimatedDuration = e.target.value;
              form.setValue("content", newContent);
              onChange();
            }}
            data-testid="input-estimated-duration"
          />
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        <Label className="text-lg font-semibold">Slides</Label>
        {content.slides.map((slide, index) => (
          <Card key={index}>
            <CardHeader>
              <CardTitle className="flex items-center">
                <span className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold mr-3">
                  {index + 1}
                </span>
                Slide {index + 1}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Title</Label>
                  <Input
                    value={slide.title}
                    onChange={(e) => {
                      const newContent = { ...content };
                      newContent.slides[index].title = e.target.value;
                      form.setValue("content", newContent);
                      onChange();
                    }}
                    data-testid={`input-slide-title-${index}`}
                  />
                </div>
                <div>
                  <Label>Type</Label>
                  <Input
                    value={slide.type}
                    onChange={(e) => {
                      const newContent = { ...content };
                      newContent.slides[index].type = e.target.value;
                      form.setValue("content", newContent);
                      onChange();
                    }}
                    data-testid={`input-slide-type-${index}`}
                  />
                </div>
              </div>

              <div>
                <Label>Key Points</Label>
                {slide.keyPoints.map((point, pIndex) => (
                  <Input
                    key={pIndex}
                    value={point}
                    onChange={(e) => {
                      const newContent = { ...content };
                      newContent.slides[index].keyPoints[pIndex] = e.target.value;
                      form.setValue("content", newContent);
                      onChange();
                    }}
                    className="mb-2"
                    data-testid={`input-slide-point-${index}-${pIndex}`}
                  />
                ))}
              </div>

              <div>
                <Label>Speaker Notes</Label>
                <Textarea
                  value={slide.speakerNotes}
                  onChange={(e) => {
                    const newContent = { ...content };
                    newContent.slides[index].speakerNotes = e.target.value;
                    form.setValue("content", newContent);
                    onChange();
                  }}
                  data-testid={`textarea-slide-notes-${index}`}
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
