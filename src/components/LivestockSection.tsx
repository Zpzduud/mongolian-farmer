import React, { useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { LIVESTOCK_DATA, type LivestockId } from '../data/livestock';
import { SteppeImage } from './AlkhanKheeDivider';

interface LivestockSectionProps {
  learnedLivestock: string[];
  onToggleLearned: (id: string) => void;
}

export function LivestockSection({ learnedLivestock, onToggleLearned }: LivestockSectionProps) {
  const [selectedId, setSelectedId] = useState<LivestockId>('aduu');
  const active = LIVESTOCK_DATA.find((item) => item.id === selectedId) ?? LIVESTOCK_DATA[0];
  const isLearned = learnedLivestock.includes(active.id);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2D9C8] pb-6">
        <div>
          <p className="text-xs font-medium tracking-widest uppercase text-[#8A5A32]">
            Таван эрдэнийн сүрэг
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#1F1A17]">
            Таван хошуу мал
          </h1>
          <p className="mt-2 text-base text-[#4E4339] max-w-2xl">
            Монголчууд адуу, тэмээ, үхэр, хонь, ямааг "Таван хошуу мал" хэмээн нэрлэж, бэлчээрийн ургамлыг байгальтай зохицон тэнцвэртэй ашигладаг.
          </p>
        </div>
        <p className="text-sm text-[#594D42] font-mono-num shrink-0">
          Судалсан: {learnedLivestock.length} / {LIVESTOCK_DATA.length} мал
        </p>
      </div>

      {/* Interactive Animal Selector Tabs */}
      <div
        className="mt-6 flex flex-wrap items-center gap-2 p-1.5 bg-[#EFE9DC] rounded-xl border border-[#E2D9C8]"
        role="tablist"
        aria-label="Таван хошуу мал сонгох"
      >
        {LIVESTOCK_DATA.map((item) => {
          const activeTab = item.id === active.id;
          const done = learnedLivestock.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={activeTab}
              onClick={() => setSelectedId(item.id)}
              className={`flex-1 min-w-[110px] px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer flex items-center justify-center gap-2 ${
                activeTab
                  ? 'bg-[#1D4E89] text-white shadow-sm'
                  : 'text-[#3D342C] hover:bg-[#E4DCCB]'
              }`}
            >
              <span>{item.name}</span>
              {done && (
                <Check
                  className={`w-4 h-4 ${activeTab ? 'text-white' : 'text-[#3A6B4C]'}`}
                  aria-label="Судалсан"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Animal Detail Presentation */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Visual & Quick Ecological Profile */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl overflow-hidden border border-[#DED4C3] bg-[#FDFBF7]">
            <div className="aspect-[4/3] bg-[#EFE9DC] overflow-hidden">
              <SteppeImage
                src={active.image}
                alt={`${active.name} — ${active.classicalTitle}`}
                fallbackTitle={`${active.name} (${active.classicalTitle})`}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between gap-2 text-xs text-[#6B5E53]">
                <span>{active.category}</span>
                <span aria-hidden="true">·</span>
                <span>{active.muzzleType}</span>
              </div>
              <h2 className="mt-1 font-display text-3xl font-bold text-[#1F1A17]">
                {active.name}
              </h2>
              <p className="text-sm font-medium text-[#A65E2E]">{active.classicalTitle}</p>

              <button
                type="button"
                onClick={() => onToggleLearned(active.id)}
                className={`mt-5 w-full py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors duration-150 flex items-center justify-center gap-2 cursor-pointer ${
                  isLearned
                    ? 'bg-[#3A6B4C] text-white hover:bg-[#2F573D]'
                    : 'bg-[#1D4E89] text-white hover:bg-[#163C6B]'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>{isLearned ? 'Судалж дууссан' : 'Судалсан гэж тэмдэглэх'}</span>
              </button>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#FDFBF7] border border-[#E2D9C8]">
            <h3 className="text-sm font-semibold text-[#1F1A17]">Ардын зүйр үг</h3>
            <p className="mt-2 font-display text-xl italic text-[#3D342C] leading-snug">
              “{active.proverb}”
            </p>
          </div>
        </div>

        {/* Right: Deep Educational Content */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 sm:p-8 rounded-2xl bg-[#FDFBF7] border border-[#E2D9C8]">
            <h3 className="font-display text-2xl font-bold text-[#1F1A17]">
              Ерөнхий онцлог ба ач холбогдол
            </h3>
            <p className="mt-3 text-base text-[#3D342C] leading-relaxed">{active.description}</p>

            <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-[#EAE2D3]">
              <div>
                <dt className="text-xs font-medium text-[#6B5E53]">Аж ахуйн үүрэг</dt>
                <dd className="mt-1 text-sm text-[#1F1A17] leading-relaxed">{active.pastoralRole}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#6B5E53]">Тохиромжтой бэлчээр</dt>
                <dd className="mt-1 text-sm text-[#1F1A17] leading-relaxed">{active.preferredPasture}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#6B5E53]">Усалгааны горим</dt>
                <dd className="mt-1 text-sm text-[#1F1A17] leading-relaxed">{active.dailyWaterNeed}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#6B5E53]">Соёлын бэлгэдэл</dt>
                <dd className="mt-1 text-sm text-[#1F1A17] leading-relaxed">{active.culturalSymbol}</dd>
              </div>
            </dl>
          </div>

          {/* Age Terminology */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#FDFBF7] border border-[#E2D9C8]">
            <h3 className="font-display text-2xl font-bold text-[#1F1A17]">
              Насны нэршил
            </h3>
            <p className="mt-1 text-sm text-[#594D42]">
              Монгол малчид малын нас, хүйс бүрээр онцгой нарийвчилсан нэр томьёо хэрэглэдэг.
            </p>
            <div className="mt-4 divide-y divide-[#EAE2D3]">
              {active.ageTerms.map((term) => (
                <div key={term.name} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div className="flex items-baseline gap-3">
                    <span className="text-xs font-mono-num text-[#6B5E53] w-28 shrink-0">
                      {term.age}
                    </span>
                    <span className="text-base font-semibold text-[#1F1A17]">{term.name}</span>
                  </div>
                  <span className="text-sm text-[#594D42]">{term.note}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Products & Herding Tip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-[#FDFBF7] border border-[#E2D9C8]">
              <h3 className="text-base font-bold text-[#1F1A17]">Гол ашиг шим</h3>
              <ul className="mt-3 space-y-2 text-sm text-[#3D342C]">
                {active.products.map((prod) => (
                  <li key={prod} className="flex items-start gap-2">
                    <span className="text-[#A65E2E] font-bold" aria-hidden="true">·</span>
                    <span>{prod}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 rounded-2xl bg-[#EFE9DC] border border-[#DED4C3]">
              <h3 className="text-base font-bold text-[#1F1A17] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#A65E2E]" />
                <span>Малчны нарийн ухаан</span>
              </h3>
              <p className="mt-3 text-sm text-[#3D342C] leading-relaxed">{active.herdingTip}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
