"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Globe, Menu, X, ChevronDown } from "lucide-react";

export default function Navbar({ lng }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const pathname = usePathname();
  const router = useRouter();

  // Helper to toggle language
  const toggleLanguage = () => {
    const segments = pathname.split("/");
    const currentLocale = segments[1];
    const newLocale = currentLocale === "zh" ? "en" : "zh";
    segments[1] = newLocale;
    router.push(segments.join("/"));
  };

  const navLinks = {
    en: [
      { name: "Home", href: `/${lng}` },
      {
        name: "About Group",
        dropdown: [
          { name: "Company Intro", href: `/${lng}#about` },
          { name: "Vision & Mission", href: `/${lng}/about#vision` },
          { name: "Company Culture", href: `/${lng}/about#culture` },
        ],
      },
      {
        name: "Our Team",
        dropdown: [
          { name: "Founder", href: `/${lng}/team#founder` },
          { name: "Management", href: `/${lng}/team#management` },
          { name: "Core Team", href: `/${lng}/team#core` },
        ],
      },
      { name: "Services", href: `/${lng}/services` },
      { name: "Contact Us", href: `/${lng}/contact` },
    ],
    zh: [
      { name: "首页", href: `/${lng}` },
      {
        name: "集团简介",
        dropdown: [
          { name: "公司介绍", href: `/${lng}#about` },
          { name: "愿景与使命", href: `/${lng}/about#vision` },
          { name: "公司文化", href: `/${lng}/about#culture` },
        ],
      },
      {
        name: "我们的团队",
        dropdown: [
          { name: "创始人", href: `/${lng}/team#founder` },
          { name: "管理层", href: `/${lng}/team#management` },
          { name: "核心团队", href: `/${lng}/team#core` },
        ],
      },
      { name: "核心服务", href: `/${lng}/services` },
      { name: "联系我们", href: `/${lng}/contact` },
    ],
  };

  const currentLinks = navLinks[lng] || navLinks.en;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-surface/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-6 md:h-20">
        {/* Logo */}
        <Link href={`/${lng}`} className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-mainText md:text-xl">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-white font-bold text-sm">GP</span>
          <span>
            Gyden<span className="text-accent font-semibold">Group</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-8 desktop:flex">
          {currentLinks.map((link, idx) => {
            if (link.dropdown) {
              return (
                <div
                  key={idx}
                  className="relative group py-2"
                  onMouseEnter={() => setActiveDropdown(idx)}
                  onMouseLeave={() => setActiveDropdown(null)}
                >
                  <button className="flex items-center gap-1 text-sm font-medium text-secondaryText hover:text-accent transition-colors">
                    {link.name}
                    <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180" />
                  </button>
                  <div className="absolute left-0 top-full hidden w-52 rounded-lg border border-border bg-surface p-2 shadow-lg group-hover:block animate-fade-in">
                    {link.dropdown.map((subItem, sIdx) => (
                      <Link
                        key={sIdx}
                        href={subItem.href}
                        className="block rounded-md px-3.5 py-2 text-sm text-secondaryText hover:bg-muted hover:text-accent transition-all"
                      >
                        {subItem.name}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            }
            return (
              <Link
                key={idx}
                href={link.href}
                className="text-sm font-medium text-secondaryText hover:text-accent transition-colors"
              >
                {link.name}
              </Link>
            );
          })}

          {/* Lang Toggle */}
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 rounded-full border border-border bg-muted px-4 py-1.5 text-xs font-semibold text-secondaryText hover:bg-border transition-all"
          >
            <Globe className="h-3.5 w-3.5" />
            {lng === "zh" ? "EN" : "简体中文"}
          </button>
        </nav>

        {/* Mobile Hamburger Button */}
        <div className="flex items-center gap-4 desktop:hidden">
          <button
            onClick={toggleLanguage}
            className="flex h-8 items-center gap-1 rounded-full border border-border bg-muted px-3 text-xs font-semibold text-secondaryText"
          >
            <Globe className="h-3.5 w-3.5" />
            {lng === "zh" ? "EN" : "中"}
          </button>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="rounded-md p-1.5 text-secondaryText hover:bg-muted hover:text-mainText"
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="border-t border-border bg-surface desktop:hidden">
          <div className="space-y-1.5 px-6 py-4">
            {currentLinks.map((link, idx) => {
              if (link.dropdown) {
                return (
                  <div key={idx} className="space-y-1 py-1">
                    <div className="text-xs font-bold uppercase tracking-wider text-mutedText px-2">{link.name}</div>
                    {link.dropdown.map((subItem, sIdx) => (
                      <Link
                        key={sIdx}
                        href={subItem.href}
                        onClick={() => setIsOpen(false)}
                        className="block rounded-md px-3 py-2 text-sm font-medium text-secondaryText hover:bg-muted hover:text-accent"
                      >
                        {subItem.name}
                      </Link>
                    ))}
                  </div>
                );
              }
              return (
                <Link
                  key={idx}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className="block rounded-md px-3 py-2.5 text-base font-semibold text-secondaryText hover:bg-muted hover:text-accent"
                >
                  {link.name}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
