import React from "react";
import { Link, useLocation } from "wouter";
import { Home, LineChart, FileDown, Search } from "lucide-react";

export function Shell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: Home, label: "Check-in" },
    { href: "/suspects", icon: Search, label: "Suspects" },
    { href: "/dashboard", icon: LineChart, label: "Dashboard" },
    { href: "/export", icon: FileDown, label: "Export" },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground transition-colors duration-300">
      <main className="flex-1 flex flex-col w-full max-w-4xl mx-auto px-4 py-6 md:px-8 md:py-10 pb-24 md:pb-10">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border shadow-lg pb-safe">
        <div className="flex items-center justify-around h-16 px-2">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href} className="flex-1 flex justify-center">
                <div
                  className={`flex flex-col items-center justify-center space-y-1 w-full h-full py-1 ${
                    isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                  } transition-colors`}
                >
                  <item.icon className={`h-5 w-5 ${isActive ? "stroke-[2.5px]" : "stroke-2"}`} />
                  <span className="text-[10px] font-medium">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Desktop Top Nav */}
      <nav className="hidden md:flex fixed top-0 left-0 right-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
        <div className="max-w-4xl mx-auto w-full flex items-center justify-between h-16 px-8">
          <div className="font-serif text-lg font-semibold tracking-wide text-primary">
            Element
          </div>
          <div className="flex space-x-1">
            {navItems.map((item) => {
              const isActive = location === item.href;
              return (
                <Link key={item.href} href={item.href}>
                  <div
                    className={`px-4 py-2 rounded-md flex items-center space-x-2 transition-all ${
                      isActive
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-muted-foreground hover:bg-accent/10 hover:text-foreground"
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    <span className="text-sm">{item.label}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      <footer className="mt-auto py-6 text-center text-xs text-muted-foreground border-t border-border/50">
        Personal lifestyle journal. No medical advice or clinical monitoring provided.
      </footer>
    </div>
  );
}
