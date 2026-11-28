import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type AppSectionId = 'home' | 'livestock' | 'nomadic' | 'encyclopedia' | 'games' | 'quiz';

interface NavbarProps {
  activeSection: AppSectionId;
  onNavigate: (section: AppSectionId) => void;
  progressPercent: number;
}

const NAV_ITEMS: { id: AppSectionId; label: string }[] = [
  { id: 'home', label: 'Нүүр' },
  { id: 'livestock', label: 'Таван мал' },
  { id: 'nomadic', label: 'Ахуй ёс' },
  { id: 'encyclopedia', label: 'Мэдлэгийн сан' },
  { id: 'games', label: 'Тоглоом' },
];

export function Navbar({ activeSection, onNavigate, progressPercent }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (id: AppSectionId) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F8F4EC]/95 backdrop-blur-sm border-b border-[#E2D9C8]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#1F1A17] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4E89]"
        >
          Монгол Малчин
        </a>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Үндсэн цэс">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4E89] ${
                  isActive
                    ? 'text-[#1D4E89] border-[#1D4E89]'
                    : 'text-[#594D42] border-transparent hover:text-[#1F1A17] hover:border-[#C7B9A5]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary CTA button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('quiz')}
            aria-label={`Малчны сорил эхлүүлэх, суралцсан ахиц ${progressPercent}%`}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1D4E89] hover:bg-[#163C6B] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4E89]"
          >
            Малчны сорил
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Цэс хаах' : 'Цэс нээх'}
            aria-expanded={mobileOpen}
            className="md:hidden p-2 rounded-lg text-[#1F1A17] hover:bg-[#EFE9DC] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          className="md:hidden bg-[#FDFBF7] border-b border-[#E2D9C8] px-4 py-3 flex flex-col gap-1"
          aria-label="Гар утасны цэс"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#1D4E89] text-white'
                    : 'text-[#3D342C] hover:bg-[#EFE9DC]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
