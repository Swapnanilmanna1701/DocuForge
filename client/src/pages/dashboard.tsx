import { useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DocumentCard } from "@/components/document/document-card";
import { DocumentGenerator } from "@/components/document/document-generator";
import { Navbar } from "@/components/layout/navbar";
import { useAuth } from "@/hooks/use-auth";
import { GeneratedDocument } from "@shared/schema";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();

  // Redirect to landing if not logged in
  useEffect(() => {
    if (!user) {
      setLocation("/");
    }
  }, [user, setLocation]);

  const {
    data: documents,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["/api/documents"],
    enabled: !!user,
  });

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  if (!user) {
    return null; // Will redirect
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Background Grid Pattern */}
      <div className="fixed inset-0 grid-pattern pointer-events-none" />

      <Navbar 
        user={user} 
        onLogout={handleLogout}
        showUserMenu 
      />

      <div className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Welcome Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-12"
          >
            <div className="glass rounded-3xl p-8 mb-8">
              <h1 className="text-4xl font-bold mb-4">
                Welcome back, {user.fullName || user.username}! 👋
              </h1>
              <p className="text-xl text-muted-foreground">
                Ready to create some amazing business documents today?
              </p>
            </div>
          </motion.div>

          {/* Stats Overview */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
          >
            <Card className="glass">
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold gradient-text-amber-orange mb-2">
                  {Array.isArray(documents) ? documents.length : 0}
                </div>
                <div className="text-muted-foreground">Total Documents</div>
              </CardContent>
            </Card>

            <Card className="glass">
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold gradient-text-amber-orange mb-2">
                  {Array.isArray(documents) ? documents.filter((doc: GeneratedDocument) => 
                    new Date(doc.createdAt).getMonth() === new Date().getMonth()
                  ).length : 0}
                </div>
                <div className="text-muted-foreground">This Month</div>
              </CardContent>
            </Card>

            <Card className="glass">
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold gradient-text-amber-orange mb-2">
                  {Array.isArray(documents) && documents.length > 0 ? Math.round(
                    documents.reduce((acc: number, doc: GeneratedDocument) => 
                      acc + (doc.confidence || 0), 0
                    ) / documents.length
                  ) : 0}%
                </div>
                <div className="text-muted-foreground">Avg. Confidence</div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Document Generator */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mb-12"
          >
            <Card className="glass">
              <CardHeader>
                <CardTitle className="text-2xl font-bold flex items-center">
                  <i className="fas fa-magic mr-3 text-primary" />
                  Generate New Document
                </CardTitle>
              </CardHeader>
              <CardContent>
                <DocumentGenerator onSuccess={refetch} />
              </CardContent>
            </Card>
          </motion.div>

          {/* Documents Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold mb-2">My Documents</h2>
                <p className="text-muted-foreground">
                  {Array.isArray(documents) ? documents.length : 0} documents generated
                </p>
              </div>
              <Button 
                variant="outline" 
                className="glass"
                data-testid="button-filter"
              >
                <i className="fas fa-filter mr-2" />
                Filter
              </Button>
            </div>

            {/* Documents Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="glass">
                    <CardContent className="p-6">
                      <Skeleton className="w-12 h-12 rounded-xl mb-4" />
                      <Skeleton className="h-6 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-full mb-4" />
                      <div className="flex justify-between">
                        <Skeleton className="h-4 w-20" />
                        <div className="flex space-x-2">
                          <Skeleton className="h-6 w-6" />
                          <Skeleton className="h-6 w-6" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : error ? (
              <Card className="glass">
                <CardContent className="p-8 text-center">
                  <i className="fas fa-exclamation-triangle text-4xl text-destructive mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Error Loading Documents</h3>
                  <p className="text-muted-foreground mb-4">
                    There was a problem loading your documents. Please try again.
                  </p>
                  <Button onClick={() => refetch()} data-testid="button-retry">
                    <i className="fas fa-refresh mr-2" />
                    Try Again
                  </Button>
                </CardContent>
              </Card>
            ) : !Array.isArray(documents) || documents.length === 0 ? (
              <Card className="glass">
                <CardContent className="p-12 text-center">
                  <i className="fas fa-file-alt text-6xl text-muted-foreground mb-6" />
                  <h3 className="text-2xl font-semibold mb-4">No Documents Yet</h3>
                  <p className="text-muted-foreground mb-6">
                    You haven't created any documents yet. Use the generator above to get started!
                  </p>
                  <Button 
                    onClick={() => document.getElementById('document-generator')?.scrollIntoView({ behavior: 'smooth' })}
                    data-testid="button-create-first-document"
                  >
                    <i className="fas fa-plus mr-2" />
                    Create Your First Document
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {documents.map((document: GeneratedDocument, index: number) => (
                  <motion.div
                    key={document.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                  >
                    <DocumentCard 
                      document={document} 
                      onUpdate={refetch}
                    />
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
