import React, { useState } from 'react';
import type { AppSectionId } from './Navbar';

interface FooterProps {
  onNavigate: (section: AppSectionId) => void;
  progressPercent: number;
  rankTitle: string;
  onResetProgress: () => void;
}

export function Footer({ onNavigate, progressPercent, rankTitle, onResetProgress }: FooterProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <footer className="bg-[#EFE9DC] border-t border-[#DED4C3] mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5">
            <p className="font-display text-2xl font-bold text-[#1F1A17]">Монгол Малчин</p>
            <p className="mt-2 text-sm text-[#594D42] leading-relaxed max-w-md">
              Монгол нүүдэлчдийн олон зуун жилийн турш хуримтлуулсан байгаль орчинтой зохицон амьдрах ухаан, таван хошуу малын соёл, өв уламжлалыг хойч үедээ танин мэдүүлэх цахим аялал.
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold text-[#1F1A17] mb-3">Хөтөч хэсгүүд</h3>
            <ul className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-[#594D42]">
              <li>
                <button type="button" onClick={() => onNavigate('home')} className="hover:text-[#1D4E89] transition-colors cursor-pointer">
                  Нүүр хуудас
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('livestock')} className="hover:text-[#1D4E89] transition-colors cursor-pointer">
                  Таван хошуу мал
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('nomadic')} className="hover:text-[#1D4E89] transition-colors cursor-pointer">
                  Улирал ба Гэр
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('encyclopedia')} className="hover:text-[#1D4E89] transition-colors cursor-pointer">
                  Мэдлэгийн сан
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('quiz')} className="hover:text-[#1D4E89] transition-colors cursor-pointer">
                  Малчны сорил
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('games')} className="hover:text-[#1D4E89] transition-colors cursor-pointer">
                  Пиксел тоглоом
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-[#1F1A17] mb-2">Таны ахиц</h3>
            <p className="text-sm text-[#594D42]">
              Цол: <span className="font-semibold text-[#1F1A17]">{rankTitle}</span>
            </p>
            <p className="text-sm text-[#594D42] mt-1 font-mono-num">
              Нийт судалсан: {progressPercent}%
            </p>

            <div className="mt-4">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="text-xs text-[#7A6A5C] underline underline-offset-4 hover:text-[#9A3412] transition-colors cursor-pointer"
                >
                  Ахицыг шинэчлэх
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="px-3 py-1.5 text-xs font-medium bg-[#9A3412] text-white rounded-md hover:bg-[#7C2D12] cursor-pointer"
                  >
                    Баталгаажуулах
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-1.5 text-xs font-medium text-[#594D42] hover:text-[#1F1A17] cursor-pointer"
                  >
                    Болих
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#DED4C3] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B5E53]">
          <span>Монгол Малчин · Нүүдэлчдийн өв соёлын цахим өргөө</span>
          <span>Байгаль, мал сүрэг, уламжлалт ухааны хөтөч</span>
        </div>
      </div>
    </footer>
  );
}
