import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useIsMobile } from "@/hooks/use-mobile";
import { User } from "@shared/schema";

interface NavbarProps {
  user?: User | null;
  onLogin?: () => void;
  onLogout?: () => void;
  showUserMenu?: boolean;
}

export function Navbar({ user, onLogin, onLogout, showUserMenu = false }: NavbarProps) {
  const [, setLocation] = useLocation();
  const isMobile = useIsMobile();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleNavigation = (path: string) => {
    setLocation(path);
    setIsMobileMenuOpen(false);
  };

  const getUserInitials = (user: User) => {
    if (user.fullName) {
      return user.fullName.split(" ").map(n => n[0]).join("").toUpperCase();
    }
    return user.username.substring(0, 2).toUpperCase();
  };

  return (
    <motion.nav 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 glass rounded-full px-8 py-4 shadow-2xl"
      data-testid="navbar"
    >
      <div className="flex items-center justify-between space-x-8">
        {/* Logo */}
        <motion.div 
          className="flex items-center space-x-3 cursor-pointer"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => handleNavigation("/")}
          data-testid="logo"
        >
          <div className="w-10 h-10 gradient-amber-orange rounded-xl flex items-center justify-center animate-glow">
            <i className="fas fa-chart-line text-white text-lg" />
          </div>
          <span className="text-2xl font-bold gradient-text-amber-orange">ASPIR</span>
        </motion.div>

        {/* Desktop Navigation Links */}
        {!isMobile && !showUserMenu && (
          <div className="hidden md:flex items-center space-x-6">
            <NavLink href="#features" label="Features" />
            <NavLink href="#documents" label="Documents" />
            <NavLink href="#pricing" label="Pricing" />
          </div>
        )}

        {/* Desktop User Menu */}
        {!isMobile && showUserMenu && user && (
          <div className="hidden md:flex items-center space-x-6">
            <Button
              variant="ghost"
              onClick={() => handleNavigation("/dashboard")}
              className="hover:text-primary transition-colors"
              data-testid="nav-dashboard"
            >
              Dashboard
            </Button>
            <Button
              variant="ghost"
              onClick={() => handleNavigation("/documents")}
              className="hover:text-primary transition-colors"
              data-testid="nav-documents"
            >
              Documents
            </Button>
          </div>
        )}

        {/* Right Side */}
        <div className="flex items-center space-x-4">
          <ThemeToggle />

          {/* Mobile Menu Button */}
          {isMobile && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="glass glass-hover w-10 h-10 md:hidden"
              data-testid="button-mobile-menu"
            >
              <i className={`fas ${isMobileMenuOpen ? "fa-times" : "fa-bars"}`} />
            </Button>
          )}

          {/* Desktop Auth Buttons */}
          {!isMobile && !user && (
            <Button
              onClick={onLogin}
              className="gradient-amber-orange text-white hover:shadow-lg transition-all"
              data-testid="button-login"
            >
              Login
            </Button>
          )}

          {/* Desktop User Menu */}
          {!isMobile && user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-10 w-10 rounded-full glass glass-hover"
                  data-testid="button-user-menu"
                >
                  <Avatar className="h-10 w-10">
                    <AvatarImage src="" alt={user.username} />
                    <AvatarFallback className="gradient-amber-orange text-white">
                      {getUserInitials(user)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="glass border-border/20 w-56" align="end">
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1 leading-none">
                    <p className="font-semibold" data-testid="text-user-name">
                      {user.fullName || user.username}
                    </p>
                    <p className="text-xs text-muted-foreground" data-testid="text-user-email">
                      {user.email}
                    </p>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => handleNavigation("/dashboard")}
                  data-testid="menu-dashboard"
                >
                  <i className="fas fa-tachometer-alt mr-2" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleNavigation("/profile")}
                  data-testid="menu-profile"
                >
                  <i className="fas fa-user mr-2" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleNavigation("/settings")}
                  data-testid="menu-settings"
                >
                  <i className="fas fa-cog mr-2" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={onLogout}
                  className="text-destructive focus:text-destructive"
                  data-testid="menu-logout"
                >
                  <i className="fas fa-sign-out-alt mr-2" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobile && isMobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="absolute top-full left-0 right-0 mt-2 glass rounded-2xl p-6 border border-border/20"
          data-testid="mobile-menu"
        >
          <div className="flex flex-col space-y-4">
            {!showUserMenu && (
              <>
                <MobileNavLink href="#features" label="Features" onClick={() => setIsMobileMenuOpen(false)} />
                <MobileNavLink href="#documents" label="Documents" onClick={() => setIsMobileMenuOpen(false)} />
                <MobileNavLink href="#pricing" label="Pricing" onClick={() => setIsMobileMenuOpen(false)} />
              </>
            )}

            {showUserMenu && user && (
              <>
                <MobileNavLink 
                  href="/dashboard" 
                  label="Dashboard" 
                  onClick={() => handleNavigation("/dashboard")} 
                />
                <MobileNavLink 
                  href="/profile" 
                  label="Profile" 
                  onClick={() => handleNavigation("/profile")} 
                />
                <MobileNavLink 
                  href="/settings" 
                  label="Settings" 
                  onClick={() => handleNavigation("/settings")} 
                />
              </>
            )}

            <div className="border-t border-border/20 pt-4">
              {user ? (
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src="" alt={user.username} />
                      <AvatarFallback className="gradient-amber-orange text-white text-xs">
                        {getUserInitials(user)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-sm">{user.fullName || user.username}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onLogout}
                    className="w-full glass"
                    data-testid="button-mobile-logout"
                  >
                    <i className="fas fa-sign-out-alt mr-2" />
                    Log out
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={onLogin}
                  className="w-full gradient-amber-orange text-white"
                  data-testid="button-mobile-login"
                >
                  Login
                </Button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </motion.nav>
  );
}

function NavLink({ href, label }: { href: string; label: string }) {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <a
      href={href}
      onClick={handleClick}
      className="text-foreground hover:text-primary transition-colors font-medium"
      data-testid={`nav-${label.toLowerCase()}`}
    >
      {label}
    </a>
  );
}

function MobileNavLink({ href, label, onClick }: { href: string; label: string; onClick: () => void }) {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (href.startsWith("#")) {
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
    onClick();
  };

  return (
    <a
      href={href}
      onClick={handleClick}
      className="text-foreground hover:text-primary transition-colors font-medium py-2"
      data-testid={`mobile-nav-${label.toLowerCase()}`}
    >
      {label}
    </a>
  );
}
