import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AuthModal } from "@/components/auth/auth-modal";
import { DocumentGenerator } from "@/components/document/document-generator";
import { Navbar } from "@/components/layout/navbar";
import { useAuth } from "@/hooks/use-auth";

export default function Landing() {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("register");
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  // Redirect to dashboard if already logged in
  useEffect(() => {
    if (user) {
      setLocation("/dashboard");
    }
  }, [user, setLocation]);

  const handleGetStarted = () => {
    if (user) {
      setLocation("/dashboard");
    } else {
      setAuthMode("register");
      setShowAuthModal(true);
    }
  };

  const handleLogin = () => {
    setAuthMode("login");
    setShowAuthModal(true);
  };

  return (
    <div className="min-h-screen bg-background transition-all duration-500">
      {/* Background Grid Pattern */}
      <div className="fixed inset-0 grid-pattern pointer-events-none" />

      <Navbar onLogin={handleLogin} />

      {/* Hero Section */}
      <section className="min-h-screen flex items-center justify-center pt-32 pb-20 px-6">
        <div className="max-w-6xl mx-auto text-center">
          {/* Hero Content */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="glass rounded-3xl p-12 shadow-2xl mb-12 animate-float"
          >
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-6xl md:text-8xl font-bold mb-8"
            >
              <span className="gradient-text-amber-orange animate-pulse">AI-Powered</span>
              <br />
              <span className="text-foreground">Business Strategy</span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-4xl mx-auto"
            >
              Transform your business ideas into professional-grade documents in minutes. 
              Generate Business Model Canvas, Competitor Analysis, and Pitch Decks with AI.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <Button
                onClick={handleGetStarted}
                size="lg"
                className="gradient-amber-orange text-white hover:shadow-2xl hover:scale-105 transition-all duration-300 px-8 py-4 text-lg font-semibold"
                data-testid="button-get-started"
              >
                Start Creating <i className="fas fa-arrow-right ml-2" />
              </Button>
              
              <Button
                variant="outline"
                size="lg"
                className="glass glass-hover border-border/20 px-8 py-4 text-lg font-semibold"
                data-testid="button-watch-demo"
              >
                Watch Demo <i className="fas fa-play ml-2" />
              </Button>
            </motion.div>
          </motion.div>

          {/* Stats */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            <Card className="glass glass-hover">
              <CardContent className="p-8 text-center">
                <div className="text-4xl font-bold gradient-text-amber-orange mb-2">5 Min</div>
                <div className="text-muted-foreground">Average Generation Time</div>
              </CardContent>
            </Card>
            
            <Card className="glass glass-hover">
              <CardContent className="p-8 text-center">
                <div className="text-4xl font-bold gradient-text-amber-orange mb-2">$5K+</div>
                <div className="text-muted-foreground">Consulting Cost Saved</div>
              </CardContent>
            </Card>
            
            <Card className="glass glass-hover">
              <CardContent className="p-8 text-center">
                <div className="text-4xl font-bold gradient-text-amber-orange mb-2">90%</div>
                <div className="text-muted-foreground">User Satisfaction</div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-bold mb-6">Powerful Features</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Everything you need to create professional business documents with AI assistance
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature cards */}
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Card className="glass glass-hover h-full hover:scale-105 transition-all duration-300">
                  <CardContent className="p-8">
                    <div className={`w-16 h-16 ${feature.iconBg} rounded-2xl flex items-center justify-center mb-6`}>
                      <i className={`${feature.icon} text-white text-2xl`} />
                    </div>
                    <h3 className="text-2xl font-bold mb-4">{feature.title}</h3>
                    <p className="text-muted-foreground mb-6">{feature.description}</p>
                    <img 
                      src={feature.image} 
                      alt={feature.title}
                      className="rounded-xl w-full h-48 object-cover"
                    />
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Document Generator Demo */}
      <section id="documents" className="py-20 px-6 bg-gradient-to-br from-amber-50/50 to-orange-50/50 dark:from-gray-900/50 dark:to-black/50">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-bold mb-6">Generate Professional Documents</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              See how easy it is to create professional business documents with AI
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <DocumentGenerator preview={true} />
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 px-6 bg-gradient-to-r from-amber-50/50 to-orange-50/50 dark:from-gray-900/50 dark:to-black/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-8">
              <div className="w-12 h-12 gradient-amber-orange rounded-xl flex items-center justify-center">
                <i className="fas fa-chart-line text-white text-xl" />
              </div>
              <span className="text-3xl font-bold gradient-text-amber-orange">ASPIR</span>
            </div>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Empowering entrepreneurs with AI-powered business strategy tools
            </p>
            <div className="flex justify-center space-x-6 mb-8">
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <i className="fab fa-twitter text-2xl" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <i className="fab fa-linkedin text-2xl" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <i className="fab fa-github text-2xl" />
              </a>
            </div>
            <div className="border-t border-border pt-8">
              <p className="text-muted-foreground">
                © 2025 ASPIR Business OS. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        mode={authMode}
        onModeChange={setAuthMode}
      />
    </div>
  );
}

const features = [
  {
    title: "AI Document Generation",
    description: "Generate professional business documents using advanced AI. Just describe your idea and get comprehensive strategy documents.",
    icon: "fas fa-robot",
    iconBg: "gradient-amber-orange",
    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300"
  },
  {
    title: "Business Model Canvas",
    description: "Create comprehensive business model canvases with all nine building blocks automatically filled based on your business idea.",
    icon: "fas fa-th-large",
    iconBg: "gradient-amber-orange",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300"
  },
  {
    title: "Competitor Analysis",
    description: "Get detailed competitor analysis with SWOT analysis, market positioning, and strategic recommendations.",
    icon: "fas fa-chart-bar",
    iconBg: "gradient-amber-orange",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300"
  },
  {
    title: "Pitch Deck Generator",
    description: "Create investor-ready pitch decks with compelling narratives, market analysis, and financial projections.",
    icon: "fas fa-presentation",
    iconBg: "gradient-amber-orange",
    image: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300"
  },
  {
    title: "Export & Sharing",
    description: "Export your documents as PDF or DOCX files. Share with team members and collaborate in real-time.",
    icon: "fas fa-download",
    iconBg: "gradient-amber-orange",
    image: "https://images.unsplash.com/photo-1497366216548-37526070297c?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300"
  },
  {
    title: "Rich Text Editor",
    description: "Customize and edit your generated documents with our powerful rich text editor. Add images, tables, and formatting.",
    icon: "fas fa-edit",
    iconBg: "gradient-amber-orange",
    image: "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300"
  },
];
