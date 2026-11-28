import React, { useState } from 'react';
import { Check, Compass, Hammer, HeartHandshake, Sun } from 'lucide-react';
import {
  GER_ZONES,
  SEASONS_DATA,
  TOOLS_AND_CUSTOMS,
  type SeasonId,
} from '../data/seasonsAndGer';
import { AlkhanKheeDivider, SteppeImage } from './AlkhanKheeDivider';

interface NomadicLifeSectionProps {
  exploredSeasons: string[];
  exploredGerZones: string[];
  onExploreSeason: (seasonId: string) => void;
  onExploreGerZone: (zoneId: string) => void;
}

export function NomadicLifeSection({
  exploredSeasons,
  exploredGerZones,
  onExploreSeason,
  onExploreGerZone,
}: NomadicLifeSectionProps) {
  const [activeSeasonId, setActiveSeasonId] = useState<SeasonId>('spring');
  const [selectedGerZoneId, setSelectedGerZoneId] = useState<string>('khoimor');
  const [toolFilter, setToolFilter] = useState<'all' | 'tool' | 'custom'>('all');

  const activeSeason = SEASONS_DATA.find((s) => s.id === activeSeasonId) ?? SEASONS_DATA[0];
  const activeGerZone = GER_ZONES.find((z) => z.id === selectedGerZoneId) ?? GER_ZONES[0];

  const handleSelectSeason = (id: SeasonId) => {
    setActiveSeasonId(id);
    onExploreSeason(id);
  };

  const handleSelectGerZone = (id: string) => {
    setSelectedGerZoneId(id);
    onExploreGerZone(id);
  };

  const filteredTools = TOOLS_AND_CUSTOMS.filter((item) =>
    toolFilter === 'all' ? true : item.type === toolFilter
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Header */}
      <div className="border-b border-[#E2D9C8] pb-6">
        <p className="text-xs font-medium tracking-widest uppercase text-[#8A5A32]">
          Байгаль, орон сууц, ёс заншил
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#1F1A17]">
          Дөрвөн улирлын нүүдэл ба Монгол гэр
        </h1>
        <p className="mt-2 text-base text-[#4E4339] max-w-2xl">
          Малчин айл жилийн дөрвөн улирлын уур амьсгал, бэлчээрийн даацад нийцүүлэн нутаг сэлгэн нүүж, Монгол гэрийнхээ дотоод дэг жаягийг чанд сахидаг.
        </p>
      </div>

      {/* PART 1: Four Seasons Wheel */}
      <section className="mt-10" aria-labelledby="seasons-heading">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 id="seasons-heading" className="font-display text-2xl sm:text-3xl font-bold text-[#1F1A17] flex items-center gap-2">
              <Sun className="w-6 h-6 text-[#A65E2E]" />
              <span>01. Дөрвөн улирлын нүүдэл</span>
            </h2>
            <p className="text-sm text-[#594D42] mt-1">
              Улирал бүр дээр дарж нутаглах газар болон өдрийн ажлын хуваарийг харна уу.
            </p>
          </div>
          <span className="text-xs font-mono-num text-[#594D42]">
            Үзсэн улирал: {exploredSeasons.length} / {SEASONS_DATA.length}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {SEASONS_DATA.map((season) => {
            const isSelected = season.id === activeSeason.id;
            const visited = exploredSeasons.includes(season.id);
            return (
              <button
                key={season.id}
                type="button"
                onClick={() => handleSelectSeason(season.id)}
                className={`p-4 rounded-xl border text-left transition-colors duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-[#1D4E89] text-white border-[#1D4E89]'
                    : 'bg-[#FDFBF7] text-[#1F1A17] border-[#E2D9C8] hover:border-[#1D4E89]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-xl font-bold">{season.name}</span>
                  {visited && (
                    <Check className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-[#3A6B4C]'}`} />
                  )}
                </div>
                <p className={`text-xs mt-1 ${isSelected ? 'text-white/80' : 'text-[#6B5E53]'}`}>
                  {season.campName} · {season.months}
                </p>
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-[#FDFBF7] rounded-2xl border border-[#E2D9C8] overflow-hidden">
          <div className="lg:col-span-5 min-h-[240px] bg-[#EFE9DC]">
            <SteppeImage
              src={activeSeason.image}
              alt={`${activeSeason.name} — ${activeSeason.campName}`}
              fallbackTitle={`${activeSeason.name} (${activeSeason.campName})`}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B5E53]">
                <span>{activeSeason.campName}</span>
                <span aria-hidden="true">·</span>
                <span>{activeSeason.months}</span>
              </div>
              <h3 className="mt-1 font-display text-3xl font-bold text-[#1F1A17]">
                {activeSeason.name} — {activeSeason.campName}
              </h3>
              <p className="mt-2 text-sm text-[#4E4339] leading-relaxed">
                <strong className="text-[#1F1A17]">Цаг агаар:</strong> {activeSeason.weatherSummary}
              </p>
              <p className="mt-2 text-sm text-[#4E4339] leading-relaxed">
                <strong className="text-[#1F1A17]">Бэлчээрийн сонголт:</strong> {activeSeason.pastureRule}
              </p>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-[#EAE2D3]">
                <div>
                  <h4 className="text-sm font-semibold text-[#1F1A17]">Гол ажлууд</h4>
                  <ul className="mt-2 space-y-1.5 text-sm text-[#3D342C]">
                    {activeSeason.mainTasks.map((task) => (
                      <li key={task} className="flex items-start gap-2">
                        <span className="text-[#1D4E89] font-bold" aria-hidden="true">·</span>
                        <span>{task}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-[#1F1A17]">Өдрийн цагийн хуваарь</h4>
                  <ul className="mt-2 space-y-2 text-sm text-[#3D342C]">
                    {activeSeason.dailyRoutine.map((slot) => (
                      <li key={slot.time} className="flex items-start gap-2.5">
                        <span className="font-mono-num text-xs font-semibold text-[#A65E2E] pt-0.5 shrink-0">
                          {slot.time}
                        </span>
                        <span>{slot.activity}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <p className="mt-6 pt-4 border-t border-[#EAE2D3] font-display text-lg italic text-[#594D42]">
              “{activeSeason.wisdomQuote}”
            </p>
          </div>
        </div>
      </section>

      <AlkhanKheeDivider className="my-8" />

      {/* PART 2: Interactive Mongolian Ger Explorer */}
      <section aria-labelledby="ger-heading">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 id="ger-heading" className="font-display text-2xl sm:text-3xl font-bold text-[#1F1A17] flex items-center gap-2">
              <Compass className="w-6 h-6 text-[#1D4E89]" />
              <span>02. Монгол гэрийн бүтэц ба дотоод дэг</span>
            </h2>
            <p className="text-sm text-[#594D42] mt-1">
              Гэрийн бүдүүвч зураг эсвэл доорх хэсгүүд дээр дарж утга бэлгэдлийг уншина уу.
            </p>
          </div>
          <span className="text-xs font-mono-num text-[#594D42]">
            Судалсан бүс: {exploredGerZones.length} / {GER_ZONES.length}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Top-Down Ger Map SVG */}
          <div className="lg:col-span-6 p-6 rounded-2xl bg-[#FDFBF7] border border-[#E2D9C8] flex flex-col items-center">
            <svg
              viewBox="0 0 360 360"
              className="w-full max-w-[360px] h-auto select-none"
              role="img"
              aria-label="Монгол гэрийн дотор талын бүдүүвч"
            >
              {/* Outer Felt Wall (Хана) */}
              <circle
                cx="180"
                cy="180"
                r="148"
                fill="#F4EFE4"
                stroke={selectedGerZoneId === 'khana' ? '#1D4E89' : '#A65E2E'}
                strokeWidth={selectedGerZoneId === 'khana' ? '8' : '5'}
                className="cursor-pointer transition-colors"
                onClick={() => handleSelectGerZone('khana')}
              />

              {/* Khoimor Sector (Top / North) */}
              <path
                d="M180,180 L100,68 A138,138 0 0,1 260,68 Z"
                fill={selectedGerZoneId === 'khoimor' ? '#1D4E89' : '#E7DEC9'}
                fillOpacity={selectedGerZoneId === 'khoimor' ? 0.22 : 0.65}
                stroke="#CBBBA2"
                strokeWidth="1"
                className="cursor-pointer hover:fill-[#1D4E89]/20"
                onClick={() => handleSelectGerZone('khoimor')}
              />
              <text x="180" y="72" textAnchor="middle" className="fill-[#1F1A17] text-[12px] font-bold pointer-events-none">
                Хоймор (Хойд)
              </text>

              {/* Baruun Sector (Left / West - Men's side) */}
              <path
                d="M180,180 L100,68 A138,138 0 0,0 112,296 Z"
                fill={selectedGerZoneId === 'baruun' ? '#1D4E89' : '#EFE7D6'}
                fillOpacity={selectedGerZoneId === 'baruun' ? 0.22 : 0.7}
                stroke="#CBBBA2"
                strokeWidth="1"
                className="cursor-pointer hover:fill-[#1D4E89]/20"
                onClick={() => handleSelectGerZone('baruun')}
              />
              <text x="78" y="184" textAnchor="middle" className="fill-[#1F1A17] text-[12px] font-semibold pointer-events-none">
                Баруун тал
              </text>

              {/* Zuun Sector (Right / East - Women's side) */}
              <path
                d="M180,180 L260,68 A138,138 0 0,1 248,296 Z"
                fill={selectedGerZoneId === 'zuun' ? '#1D4E89' : '#EFE7D6'}
                fillOpacity={selectedGerZoneId === 'zuun' ? 0.22 : 0.7}
                stroke="#CBBBA2"
                strokeWidth="1"
                className="cursor-pointer hover:fill-[#1D4E89]/20"
                onClick={() => handleSelectGerZone('zuun')}
              />
              <text x="282" y="184" textAnchor="middle" className="fill-[#1F1A17] text-[12px] font-semibold pointer-events-none">
                Зүүн тал
              </text>

              {/* Uni spokes (Унь) */}
              {Array.from({ length: 16 }).map((_, idx) => {
                const angle = (idx * Math.PI * 2) / 16;
                const x1 = 180 + Math.cos(angle) * 42;
                const y1 = 180 + Math.sin(angle) * 42;
                const x2 = 180 + Math.cos(angle) * 140;
                const y2 = 180 + Math.sin(angle) * 140;
                return (
                  <line
                    key={idx}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={selectedGerZoneId === 'uni' ? '#1D4E89' : '#B7895B'}
                    strokeWidth={selectedGerZoneId === 'uni' ? '2.2' : '1'}
                    strokeOpacity="0.55"
                    className="cursor-pointer"
                    onClick={() => handleSelectGerZone('uni')}
                  />
                );
              })}

              {/* Center Toono (Тооно) */}
              <circle
                cx="180"
                cy="180"
                r="42"
                fill={selectedGerZoneId === 'toono' ? '#1D4E89' : '#D97706'}
                fillOpacity={selectedGerZoneId === 'toono' ? 0.28 : 0.22}
                stroke={selectedGerZoneId === 'toono' ? '#1D4E89' : '#9A3412'}
                strokeWidth="3"
                className="cursor-pointer"
                onClick={() => handleSelectGerZone('toono')}
              />
              <line x1="150" y1="180" x2="210" y2="180" stroke="#9A3412" strokeWidth="1.5" className="pointer-events-none" />
              <line x1="180" y1="150" x2="180" y2="210" stroke="#9A3412" strokeWidth="1.5" className="pointer-events-none" />
              <circle cx="180" cy="180" r="20" fill="#F8F4EC" fillOpacity="0.88" className="pointer-events-none" />
              <text x="180" y="184" textAnchor="middle" className="fill-[#1F1A17] text-[11px] font-bold pointer-events-none">
                Тооно
              </text>

              {/* Two Pillars (Багана) */}
              <circle
                cx="148"
                cy="180"
                r="8"
                fill={selectedGerZoneId === 'bagana' ? '#1D4E89' : '#A65E2E'}
                className="cursor-pointer"
                onClick={() => handleSelectGerZone('bagana')}
              />
              <circle
                cx="212"
                cy="180"
                r="8"
                fill={selectedGerZoneId === 'bagana' ? '#1D4E89' : '#A65E2E'}
                className="cursor-pointer"
                onClick={() => handleSelectGerZone('bagana')}
              />

              {/* Door (Хаалга - South) */}
              <rect
                x="130"
                y="314"
                width="100"
                height="26"
                rx="5"
                fill={selectedGerZoneId === 'khaalga' ? '#1D4E89' : '#9A3412'}
                className="cursor-pointer"
                onClick={() => handleSelectGerZone('khaalga')}
              />
              <text x="180" y="331" textAnchor="middle" className="fill-white text-[11px] font-semibold pointer-events-none">
                Хаалга (Урд)
              </text>
            </svg>

            <p className="mt-3 text-xs text-[#6B5E53] text-center">
              Зүүн ба Баруун тал нь гэрийн хоймороос хаалга руу харж зогсох үеийн зүгээр нэрлэгдэнэ.
            </p>
          </div>

          {/* Zone Buttons + Active Explanation */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex flex-wrap gap-2">
              {GER_ZONES.map((zone) => {
                const isSelected = zone.id === activeGerZone.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => handleSelectGerZone(zone.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#1D4E89] text-white'
                        : 'bg-[#EFE9DC] text-[#3D342C] hover:bg-[#E4DCCB]'
                    }`}
                  >
                    {zone.name}
                  </button>
                );
              })}
            </div>

            <div className="p-6 sm:p-7 rounded-2xl bg-[#FDFBF7] border border-[#E2D9C8]">
              <div className="flex items-center gap-2 text-xs text-[#6B5E53]">
                <span>{activeGerZone.structureType}</span>
                <span aria-hidden="true">·</span>
                <span>{activeGerZone.positionLabel}</span>
              </div>
              <h3 className="mt-1 font-display text-3xl font-bold text-[#1F1A17]">
                {activeGerZone.name}
              </h3>
              <p className="mt-3 text-base text-[#3D342C] leading-relaxed">
                {activeGerZone.description}
              </p>
              <div className="mt-5 pt-4 border-t border-[#EAE2D3]">
                <p className="text-xs font-semibold text-[#8A5A32]">Ёс дэг ба Бэлгэдэл</p>
                <p className="mt-1 text-sm text-[#3D342C] leading-relaxed">
                  {activeGerZone.culturalRule}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <AlkhanKheeDivider className="my-8" />

      {/* PART 3: Traditional Tools & Customs */}
      <section aria-labelledby="tools-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 id="tools-heading" className="font-display text-2xl sm:text-3xl font-bold text-[#1F1A17]">
              03. Уламжлалт багаж ба Ёс заншил
            </h2>
            <p className="text-sm text-[#594D42] mt-1">
              Өдөр тутмын мал маллагааны гол хэрэглэл ба нүүдэлчдийн нандин зан үйл.
            </p>
          </div>

          <div className="inline-flex p-1 bg-[#EFE9DC] rounded-lg border border-[#E2D9C8] shrink-0">
            <button
              type="button"
              onClick={() => setToolFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                toolFilter === 'all' ? 'bg-white text-[#1F1A17] shadow-sm' : 'text-[#594D42]'
              }`}
            >
              Бүгд
            </button>
            <button
              type="button"
              onClick={() => setToolFilter('tool')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                toolFilter === 'tool' ? 'bg-white text-[#1F1A17] shadow-sm' : 'text-[#594D42]'
              }`}
            >
              Багаж хэрэгсэл
            </button>
            <button
              type="button"
              onClick={() => setToolFilter('custom')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                toolFilter === 'custom' ? 'bg-white text-[#1F1A17] shadow-sm' : 'text-[#594D42]'
              }`}
            >
              Ёс заншил
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredTools.map((item) => (
            <article
              key={item.id}
              className="p-6 rounded-2xl bg-[#FDFBF7] border border-[#E2D9C8] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#6B5E53]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#8A5A32]">
                    {item.type === 'tool' ? (
                      <Hammer className="w-3.5 h-3.5" />
                    ) : (
                      <HeartHandshake className="w-3.5 h-3.5" />
                    )}
                    {item.type === 'tool' ? 'Уламжлалт багаж' : 'Ёс заншил'}
                  </span>
                  <span>{item.subtitle}</span>
                </div>
                <h3 className="mt-2 font-display text-2xl font-bold text-[#1F1A17]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-[#3D342C] leading-relaxed">{item.description}</p>
              </div>

              <div className="mt-4 pt-4 border-t border-[#EAE2D3] space-y-1.5 text-xs text-[#594D42]">
                <p>
                  <strong className="text-[#1F1A17]">Хэрэглээ:</strong> {item.usageOrMeaning}
                </p>
                <p>
                  <strong className="text-[#1F1A17]">Цээр ба Уламжлал:</strong> {item.materialOrRule}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
