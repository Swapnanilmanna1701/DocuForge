import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/ui/theme-provider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      className="glass glass-hover w-10 h-10"
      data-testid="button-theme-toggle"
    >
      <i className={`fas ${theme === "dark" ? "fa-sun" : "fa-moon"} ${
        theme === "dark" ? "text-orange-400" : "text-foreground"
      }`} />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
