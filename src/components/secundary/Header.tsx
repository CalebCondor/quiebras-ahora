"use client";

import React, { useState, useEffect } from "react";
import {
  Menu,
  Phone,
  Home,
  Scale,
  Gavel,
  MapPin,
  BookOpen,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const navItems = [
  { label: "Inicio", href: "/home#inicio", icon: Home },
  { label: "Nosotros", href: "/home#bufete", icon: Gavel },
  { label: "Servicios", href: "/home#servicios", icon: Scale },
  { label: "Oficinas", href: "/home#oficinas", icon: MapPin },
  { label: "Blog", href: "/blog", icon: BookOpen },
];

interface HeaderProps {
  transparentOnTop?: boolean;
}

export function Header({ transparentOnTop = false }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isDarkSurface = transparentOnTop;

  return (
    <header
      className={cn(
        "fixed top-0 left-0 w-full z-50 transition-all duration-300",
        isDarkSurface
          ? isScrolled
            ? "bg-surface-dark/90 backdrop-blur-md border-b border-white/10 py-3.5 shadow-[0_8px_30px_rgba(0,0,0,0.35)]"
            : "bg-transparent border-b border-transparent py-5 md:py-6"
          : isScrolled
            ? "bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-md py-3.5"
            : "bg-white/95 backdrop-blur-md border-b border-gray-100 py-4",
      )}
    >
      <div className="max-w-[1400px] mx-auto flex justify-between items-center px-5 sm:px-8 relative">
        {/* Brand Logo */}
        <div className="flex items-center relative z-10">
          <a
            href="/home"
            className="transition-opacity hover:opacity-85 duration-200"
            aria-label="Quiebras Ahora - Inicio"
          >
            <img
              src="/images/logo.png"
              alt="Quiebras Ahora"
              className={cn(
                "h-7 sm:h-8 w-auto object-contain transition-all duration-300",
                isDarkSurface && "brightness-0 invert",
              )}
            />
          </a>
        </div>

        {/* Centered Desktop Navigation */}
        <nav
          aria-label="Navegación principal"
          className="hidden lg:flex items-center absolute left-1/2 -translate-x-1/2"
        >
          <ul className="flex items-center gap-8 xl:gap-10">
            {navItems.map((item, idx) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  className={cn(
                    "text-[14px] tracking-tight transition-colors duration-200 relative group py-1",
                    isDarkSurface
                      ? idx === 0
                        ? "text-white font-medium"
                        : "text-white/70 hover:text-white font-normal"
                      : idx === 0
                        ? "text-primary font-semibold"
                        : "text-gray-700 hover:text-primary font-medium",
                  )}
                >
                  {item.label}
                  <span
                    className={cn(
                      "absolute -bottom-0.5 left-0 h-0.5 bg-primary transition-all duration-200",
                      idx === 0 ? "w-full" : "w-0 group-hover:w-full",
                    )}
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-4">
          <div className="hidden lg:block">
            <a
              href="/home#contacto"
              className="inline-flex items-center gap-2.5 rounded-full bg-primary hover:bg-primary-dark text-white px-5 py-2.5 text-[13px] font-semibold tracking-tight transition-all duration-200 shadow-[0_8px_24px_rgba(204,0,0,0.32)] hover:shadow-[0_10px_28px_rgba(204,0,0,0.45)] hover:-translate-y-0.5 active:translate-y-0"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
              <span>Hablemos</span>
            </a>
          </div>

          {/* Mobile Menu */}
          <div className="lg:hidden">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  className={cn(
                    "p-2 -mr-2 transition-colors duration-200 focus:outline-none",
                    isDarkSurface
                      ? "text-white hover:text-white/80"
                      : "text-gray-900 hover:text-primary",
                  )}
                  aria-label="Abrir menú"
                >
                  <Menu className="h-7 w-7" />
                </button>
              </SheetTrigger>
              <SheetContent
                side="right"
                data-lenis-prevent
                className="w-[320px] bg-white border-l-gray-100 p-0 overflow-hidden"
              >
                <div className="h-full flex flex-col">
                  <SheetHeader className="p-7 pb-4 text-left border-b border-gray-100 bg-gray-50/50">
                    <SheetTitle className="text-xl text-gray-950 font-bold tracking-tight">
                      Quiebras Ahora
                    </SheetTitle>
                  </SheetHeader>

                  <nav className="flex flex-col p-5 grow">
                    <div className="flex flex-col gap-1.5 mb-6">
                      {navItems.map((item) => (
                        <a
                          key={item.label}
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-3.5 py-3.5 px-4 rounded-xl text-gray-800 hover:bg-primary/5 transition-all group"
                        >
                          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-gray-50 group-hover:bg-primary/10 transition-colors shrink-0">
                            <item.icon
                              size={18}
                              className="text-gray-500 group-hover:text-primary transition-colors"
                            />
                          </div>
                          <span className="text-base font-semibold tracking-tight text-gray-900">
                            {item.label}
                          </span>
                          <ChevronRight className="ml-auto h-4 w-4 text-gray-300 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                        </a>
                      ))}
                    </div>

                    <div className="mt-auto space-y-3">
                      <a
                        href="/home#contacto"
                        onClick={() => setMobileOpen(false)}
                        className="w-full inline-flex items-center justify-center gap-2.5 bg-primary hover:bg-primary-dark text-white rounded-full px-6 py-3.5 text-sm font-semibold transition-colors"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-white" />
                        <span>Agendar Consulta Gratis</span>
                      </a>
                      <a
                        href="tel:+17876345208"
                        className="w-full inline-flex items-center justify-center gap-2 border border-gray-200 hover:border-primary text-gray-800 hover:text-primary rounded-full px-6 py-3 text-sm font-semibold tabular-nums transition-colors"
                      >
                        <Phone className="w-4 h-4 shrink-0" />
                        <span>+1 (787) 634-5208</span>
                      </a>
                    </div>
                  </nav>

                  <div className="p-6 bg-gray-50 border-t border-gray-100">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest text-center">
                      Bufete Lcdo. Egozcue · Puerto Rico
                    </p>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
