import { GeneratedDocument, BusinessModelCanvas, CompetitorAnalysis, PitchDeckOutline } from "@shared/schema";

// Simple document export utilities
// In a production app, you might use libraries like jsPDF, html2pdf, or server-side generation

export async function exportDocument(document: GeneratedDocument, format: "pdf" | "docx"): Promise<void> {
  try {
    if (format === "pdf") {
      await exportToPDF(document);
    } else if (format === "docx") {
      await exportToDOCX(document);
    }
  } catch (error) {
    console.error(`Export to ${format} failed:`, error);
    throw new Error(`Failed to export document as ${format.toUpperCase()}`);
  }
}

async function exportToPDF(document: GeneratedDocument): Promise<void> {
  // Create a printable HTML version of the document
  const htmlContent = generatePrintableHTML(document);
  
  // Create a new window for printing
  const printWindow = window.open("", "_blank", "width=800,height=600");
  if (!printWindow) {
    throw new Error("Could not open print window");
  }

  printWindow.document.write(htmlContent);
  printWindow.document.close();

  // Wait for content to load, then trigger print
  printWindow.onload = () => {
    setTimeout(() => {
      printWindow.print();
      // Note: In a real implementation, you might want to keep the window open
      // or use a proper PDF generation library
    }, 500);
  };
}

async function exportToDOCX(document: GeneratedDocument): Promise<void> {
  // Generate RTF content (which can be opened by Word)
  const rtfContent = generateRTFContent(document);
  
  // Create and download the file
  const blob = new Blob([rtfContent], { type: "application/rtf" });
  const url = URL.createObjectURL(blob);
  
  const link = globalThis.document.createElement("a");
  link.href = url;
  link.download = `${sanitizeFileName(document.title)}.rtf`;
  globalThis.document.body.appendChild(link);
  link.click();
  globalThis.document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
}

function generatePrintableHTML(document: GeneratedDocument): string {
  const content = renderDocumentContent(document);
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${document.title}</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 800px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          border-bottom: 2px solid #f59e0b;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        .title {
          font-size: 28px;
          font-weight: bold;
          color: #ea580c;
          margin: 0;
        }
        .meta {
          color: #666;
          margin-top: 10px;
        }
        .section {
          margin: 30px 0;
          page-break-inside: avoid;
        }
        .section-title {
          font-size: 20px;
          font-weight: bold;
          color: #ea580c;
          margin-bottom: 15px;
          padding-bottom: 5px;
          border-bottom: 1px solid #e5e7eb;
        }
        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin: 20px 0;
        }
        .card {
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 15px;
          background: #fafafa;
        }
        .card-title {
          font-weight: bold;
          margin-bottom: 10px;
          color: #374151;
        }
        ul {
          margin: 0;
          padding-left: 20px;
        }
        li {
          margin: 5px 0;
        }
        @media print {
          body { margin: 0; padding: 15px; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1 class="title">${document.title}</h1>
        <div class="meta">
          Generated on ${new Date(document.createdAt).toLocaleDateString()} • 
          Confidence: ${document.confidence}%
        </div>
      </div>
      
      <div class="section">
        <h2 class="section-title">Business Idea</h2>
        <p>${document.businessIdea}</p>
      </div>
      
      ${content}
    </body>
    </html>
  `;
}

function generateRTFContent(document: GeneratedDocument): string {
  const content = renderDocumentContentForRTF(document);
  
  return `{\\rtf1\\ansi\\deff0
{\\fonttbl{\\f0 Times New Roman;}{\\f1 Arial;}}
{\\colortbl;\\red255\\green158\\blue11;\\red234\\green88\\blue12;}

{\\f1\\fs28\\cf2\\b ${document.title}\\par}
{\\f0\\fs20 Generated on ${new Date(document.createdAt).toLocaleDateString()} • Confidence: ${document.confidence}%\\par}
\\par

{\\f1\\fs24\\cf2\\b Business Idea\\par}
{\\f0\\fs20 ${document.businessIdea}\\par}
\\par

${content}
}`;
}

function renderDocumentContent(document: GeneratedDocument): string {
  switch (document.documentType) {
    case "business_model_canvas":
      return renderBMCContent(document.content as BusinessModelCanvas);
    case "competitor_analysis":
      return renderCompetitorContent(document.content as CompetitorAnalysis);
    case "pitch_deck_outline":
      return renderPitchDeckContent(document.content as PitchDeckOutline);
    default:
      return "<p>Content not available for export</p>";
  }
}

function renderDocumentContentForRTF(document: GeneratedDocument): string {
  switch (document.documentType) {
    case "business_model_canvas":
      return renderBMCContentRTF(document.content as BusinessModelCanvas);
    case "competitor_analysis":
      return renderCompetitorContentRTF(document.content as CompetitorAnalysis);
    case "pitch_deck_outline":
      return renderPitchDeckContentRTF(document.content as PitchDeckOutline);
    default:
      return "{\\f0\\fs20 Content not available for export\\par}";
  }
}

function renderBMCContent(content: BusinessModelCanvas): string {
  const sections = [
    { key: "keyPartners", label: "Key Partners" },
    { key: "keyActivities", label: "Key Activities" },
    { key: "keyResources", label: "Key Resources" },
    { key: "valuePropositions", label: "Value Propositions" },
    { key: "customerRelationships", label: "Customer Relationships" },
    { key: "channels", label: "Channels" },
    { key: "customerSegments", label: "Customer Segments" },
    { key: "costStructure", label: "Cost Structure" },
    { key: "revenueStreams", label: "Revenue Streams" },
  ];

  const cardsHtml = sections.map(section => {
    const items = content[section.key as keyof BusinessModelCanvas] as string[];
    const itemsHtml = items.map(item => `<li>${item}</li>`).join("");
    
    return `
      <div class="card">
        <div class="card-title">${section.label}</div>
        <ul>${itemsHtml}</ul>
      </div>
    `;
  }).join("");

  return `
    <div class="section">
      <h2 class="section-title">Business Model Canvas</h2>
      <div class="grid">${cardsHtml}</div>
    </div>
  `;
}

function renderBMCContentRTF(content: BusinessModelCanvas): string {
  const sections = [
    { key: "keyPartners", label: "Key Partners" },
    { key: "keyActivities", label: "Key Activities" },
    { key: "keyResources", label: "Key Resources" },
    { key: "valuePropositions", label: "Value Propositions" },
    { key: "customerRelationships", label: "Customer Relationships" },
    { key: "channels", label: "Channels" },
    { key: "customerSegments", label: "Customer Segments" },
    { key: "costStructure", label: "Cost Structure" },
    { key: "revenueStreams", label: "Revenue Streams" },
  ];

  let rtfContent = "{\\f1\\fs24\\cf2\\b Business Model Canvas\\par}\\par";

  sections.forEach(section => {
    const items = content[section.key as keyof BusinessModelCanvas] as string[];
    rtfContent += `{\\f1\\fs20\\b ${section.label}\\par}`;
    items.forEach(item => {
      rtfContent += `{\\f0\\fs18 • ${item}\\par}`;
    });
    rtfContent += "\\par";
  });

  return rtfContent;
}

function renderCompetitorContent(content: CompetitorAnalysis): string {
  const competitorsHtml = content.competitors.map((competitor, index) => `
    <div class="card">
      <div class="card-title">${competitor.name}</div>
      <p><strong>Description:</strong> ${competitor.description}</p>
      <p><strong>Market Position:</strong> ${competitor.marketPosition}</p>
      <p><strong>Pricing Model:</strong> ${competitor.pricingModel}</p>
      <div>
        <strong>Strengths:</strong>
        <ul>${competitor.strengths.map(s => `<li>${s}</li>`).join("")}</ul>
      </div>
      <div>
        <strong>Weaknesses:</strong>
        <ul>${competitor.weaknesses.map(w => `<li>${w}</li>`).join("")}</ul>
      </div>
    </div>
  `).join("");

  return `
    <div class="section">
      <h2 class="section-title">Competitors</h2>
      <div class="grid">${competitorsHtml}</div>
    </div>
    
    <div class="section">
      <h2 class="section-title">Competitive Advantages</h2>
      <ul>${content.competitiveAdvantages.map(adv => `<li>${adv}</li>`).join("")}</ul>
    </div>
    
    <div class="section">
      <h2 class="section-title">Market Gaps</h2>
      <ul>${content.marketGaps.map(gap => `<li>${gap}</li>`).join("")}</ul>
    </div>
    
    <div class="section">
      <h2 class="section-title">Recommendations</h2>
      <ul>${content.recommendations.map(rec => `<li>${rec}</li>`).join("")}</ul>
    </div>
  `;
}

function renderCompetitorContentRTF(content: CompetitorAnalysis): string {
  let rtfContent = "{\\f1\\fs24\\cf2\\b Competitor Analysis\\par}\\par";
  
  rtfContent += "{\\f1\\fs20\\b Competitors\\par}";
  content.competitors.forEach(competitor => {
    rtfContent += `{\\f1\\fs18\\b ${competitor.name}\\par}`;
    rtfContent += `{\\f0\\fs16 ${competitor.description}\\par}`;
    rtfContent += `{\\f0\\fs16 Position: ${competitor.marketPosition}\\par}`;
    rtfContent += "\\par";
  });
  
  rtfContent += "{\\f1\\fs20\\b Competitive Advantages\\par}";
  content.competitiveAdvantages.forEach(adv => {
    rtfContent += `{\\f0\\fs16 • ${adv}\\par}`;
  });
  rtfContent += "\\par";
  
  return rtfContent;
}

function renderPitchDeckContent(content: PitchDeckOutline): string {
  const slidesHtml = content.slides.map((slide, index) => `
    <div class="card">
      <div class="card-title">Slide ${index + 1}: ${slide.title}</div>
      <p><strong>Type:</strong> ${slide.type}</p>
      <div>
        <strong>Key Points:</strong>
        <ul>${slide.keyPoints.map(point => `<li>${point}</li>`).join("")}</ul>
      </div>
      ${slide.speakerNotes ? `<p><strong>Speaker Notes:</strong> ${slide.speakerNotes}</p>` : ""}
    </div>
  `).join("");

  return `
    <div class="section">
      <h2 class="section-title">Pitch Deck Outline</h2>
      <p><strong>Total Slides:</strong> ${content.totalSlides} • <strong>Duration:</strong> ${content.estimatedDuration}</p>
      <div class="grid">${slidesHtml}</div>
    </div>
  `;
}

function renderPitchDeckContentRTF(content: PitchDeckOutline): string {
  let rtfContent = "{\\f1\\fs24\\cf2\\b Pitch Deck Outline\\par}\\par";
  rtfContent += `{\\f0\\fs18 Total Slides: ${content.totalSlides} • Duration: ${content.estimatedDuration}\\par}\\par`;
  
  content.slides.forEach((slide, index) => {
    rtfContent += `{\\f1\\fs18\\b Slide ${index + 1}: ${slide.title}\\par}`;
    rtfContent += `{\\f0\\fs16 Type: ${slide.type}\\par}`;
    rtfContent += "{\\f0\\fs16 Key Points:\\par}";
    slide.keyPoints.forEach(point => {
      rtfContent += `{\\f0\\fs16 • ${point}\\par}`;
    });
    rtfContent += "\\par";
  });
  
  return rtfContent;
}

function sanitizeFileName(fileName: string): string {
  return fileName.replace(/[^a-z0-9.-]/gi, "_");
}

// Utility function to convert HTML to plain text for RTF
function stripHtml(html: string): string {
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || "";
}

// Generate a summary for export
export function generateDocumentSummary(document: GeneratedDocument): string {
  const wordCount = document.businessIdea.split(" ").length;
  const generatedDate = new Date(document.createdAt).toLocaleDateString();
  
  return `
Document: ${document.title}
Type: ${document.documentType.replace(/_/g, " ").toUpperCase()}
Generated: ${generatedDate}
Confidence: ${document.confidence}%
Word Count: ${wordCount}

Business Idea:
${document.businessIdea}
  `.trim();
}

// Export utilities for different document types
export const documentExportUtils = {
  async exportAsPrintablePage(document: GeneratedDocument): Promise<void> {
    const htmlContent = generatePrintableHTML(document);
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
    }
  },

  async copyToClipboard(document: GeneratedDocument): Promise<void> {
    const summary = generateDocumentSummary(document);
    await navigator.clipboard.writeText(summary);
  },

  generateShareableLink(document: GeneratedDocument): string {
    return `${window.location.origin}/document/${document.id}`;
  },

  estimateReadingTime(document: GeneratedDocument): string {
    const wordCount = JSON.stringify(document.content).split(" ").length;
    const wordsPerMinute = 200;
    const minutes = Math.ceil(wordCount / wordsPerMinute);
    return `${minutes} min read`;
  },
};
