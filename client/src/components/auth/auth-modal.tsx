import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { insertUserSchema, loginSchema, type InsertUser, type LoginCredentials } from "@shared/schema";
import { z } from "zod";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "login" | "register";
  onModeChange: (mode: "login" | "register") => void;
}

const registerFormSchema = insertUserSchema;
const loginFormSchema = loginSchema;

export function AuthModal({ isOpen, onClose, mode, onModeChange }: AuthModalProps) {
  const { toast } = useToast();
  const { login } = useAuth();
  
  const registerForm = useForm<InsertUser>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      username: "",
      email: "",
      fullName: "",
      mobileNo: "",
      password: "",
    },
  });

  const loginForm = useForm<LoginCredentials>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (userData: InsertUser) => {
      const response = await apiRequest("POST", "/api/auth/register", userData);
      return response.json();
    },
    onSuccess: (data) => {
      login(data.user, data.token);
      toast({
        title: "Registration Successful! 🎉",
        description: `Welcome to ASPIR, ${data.user.fullName || data.user.username}!`,
      });
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Registration Failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const response = await apiRequest("POST", "/api/auth/login", credentials);
      return response.json();
    },
    onSuccess: (data) => {
      login(data.user, data.token);
      toast({
        title: "Welcome back! 👋",
        description: `Good to see you again, ${data.user.fullName || data.user.username}!`,
      });
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Login Failed",
        description: error.message || "Invalid email or password.",
        variant: "destructive",
      });
    },
  });

  const handleRegisterSubmit = (data: InsertUser) => {
    registerMutation.mutate(data);
  };

  const handleLoginSubmit = (data: LoginCredentials) => {
    loginMutation.mutate(data);
  };

  const isLoading = registerMutation.isPending || loginMutation.isPending;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="glass border-border/20 max-w-md" aria-describedby="auth-description">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold">
            {mode === "login" ? "Welcome Back" : "Get Started"}
          </DialogTitle>
          <p id="auth-description" className="text-center text-muted-foreground">
            {mode === "login" 
              ? "Sign in to your ASPIR account" 
              : "Create your ASPIR account"
            }
          </p>
        </DialogHeader>

        <div className="space-y-6">
          <AnimatePresence mode="wait">
            {mode === "register" ? (
              <motion.form
                key="register"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                onSubmit={registerForm.handleSubmit(handleRegisterSubmit)}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      {...registerForm.register("fullName")}
                      className="glass border-border/20"
                      placeholder="John Doe"
                      disabled={isLoading}
                      data-testid="input-full-name"
                    />
                    {registerForm.formState.errors.fullName && (
                      <p className="text-sm text-destructive">
                        {registerForm.formState.errors.fullName.message}
                      </p>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input
                      id="username"
                      {...registerForm.register("username")}
                      className="glass border-border/20"
                      placeholder="johndoe"
                      disabled={isLoading}
                      data-testid="input-username"
                      required
                    />
                    {registerForm.formState.errors.username && (
                      <p className="text-sm text-destructive">
                        {registerForm.formState.errors.username.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    {...registerForm.register("email")}
                    className="glass border-border/20"
                    placeholder="your@email.com"
                    disabled={isLoading}
                    data-testid="input-email"
                    required
                  />
                  {registerForm.formState.errors.email && (
                    <p className="text-sm text-destructive">
                      {registerForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mobileNo">Mobile Number (Optional)</Label>
                  <Input
                    id="mobileNo"
                    type="tel"
                    {...registerForm.register("mobileNo")}
                    className="glass border-border/20"
                    placeholder="+1 (555) 123-4567"
                    disabled={isLoading}
                    data-testid="input-mobile"
                  />
                  {registerForm.formState.errors.mobileNo && (
                    <p className="text-sm text-destructive">
                      {registerForm.formState.errors.mobileNo.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    {...registerForm.register("password")}
                    className="glass border-border/20"
                    placeholder="••••••••"
                    disabled={isLoading}
                    data-testid="input-password"
                    required
                  />
                  {registerForm.formState.errors.password && (
                    <p className="text-sm text-destructive">
                      {registerForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full gradient-amber-orange hover:shadow-lg transition-all"
                  disabled={isLoading}
                  data-testid="button-register"
                >
                  {isLoading ? (
                    <>
                      <i className="fas fa-spinner fa-spin mr-2" />
                      Creating Account...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </Button>
              </motion.form>
            ) : (
              <motion.form
                key="login"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
                onSubmit={loginForm.handleSubmit(handleLoginSubmit)}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="loginEmail">Email</Label>
                  <Input
                    id="loginEmail"
                    type="email"
                    {...loginForm.register("email")}
                    className="glass border-border/20"
                    placeholder="your@email.com"
                    disabled={isLoading}
                    data-testid="input-login-email"
                    required
                  />
                  {loginForm.formState.errors.email && (
                    <p className="text-sm text-destructive">
                      {loginForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="loginPassword">Password</Label>
                  <Input
                    id="loginPassword"
                    type="password"
                    {...loginForm.register("password")}
                    className="glass border-border/20"
                    placeholder="••••••••"
                    disabled={isLoading}
                    data-testid="input-login-password"
                    required
                  />
                  {loginForm.formState.errors.password && (
                    <p className="text-sm text-destructive">
                      {loginForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full gradient-amber-orange hover:shadow-lg transition-all"
                  disabled={isLoading}
                  data-testid="button-login"
                >
                  {isLoading ? (
                    <>
                      <i className="fas fa-spinner fa-spin mr-2" />
                      Signing In...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </Button>
              </motion.form>
            )}
          </AnimatePresence>

          <Separator />

          <div className="text-center">
            <Button
              variant="ghost"
              onClick={() => onModeChange(mode === "login" ? "register" : "login")}
              disabled={isLoading}
              data-testid="button-switch-mode"
            >
              {mode === "login" 
                ? "Don't have an account? Sign up" 
                : "Already have an account? Sign in"
              }
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
