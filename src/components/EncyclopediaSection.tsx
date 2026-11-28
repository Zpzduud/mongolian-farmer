import React, { useMemo, useState } from 'react';
import { BookOpen, Check, Search, X } from 'lucide-react';
import {
  ENCYCLOPEDIA_CATEGORIES,
  ENCYCLOPEDIA_ENTRIES,
  type EncyclopediaCategory,
  type EncyclopediaEntry,
} from '../data/encyclopedia';
import { filterEncyclopedia } from '../utils/learning';

interface EncyclopediaSectionProps {
  learnedIds: string[];
  onToggleLearned: (id: string) => void;
}

export function EncyclopediaSection({ learnedIds, onToggleLearned }: EncyclopediaSectionProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<EncyclopediaCategory | 'Бүгд'>('Бүгд');
  const [selectedEntry, setSelectedEntry] = useState<EncyclopediaEntry | null>(
    ENCYCLOPEDIA_ENTRIES[0]
  );

  const filtered = useMemo(
    () => filterEncyclopedia(ENCYCLOPEDIA_ENTRIES, query, category),
    [query, category]
  );

  const handleSelectEntry = (entry: EncyclopediaEntry) => {
    setSelectedEntry(entry);
    if (!learnedIds.includes(entry.id)) {
      onToggleLearned(entry.id);
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2D9C8] pb-6">
        <div>
          <p className="text-xs font-medium tracking-widest uppercase text-[#8A5A32]">
            Нүүдэлчин ухааны тайлбар толь
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#1F1A17]">
            Мэдлэгийн сан
          </h1>
          <p className="mt-2 text-base text-[#4E4339] max-w-2xl">
            Монгол малчны амьдрал ахуй, нэр томьёо, уламжлалт багаж, цаг уурын ухаантай холбоотой түлхүүр ойлголтуудыг хайж судлаарай.
          </p>
        </div>
        <p className="text-sm text-[#594D42] font-mono-num shrink-0">
          Уншсан: {learnedIds.length} / {ENCYCLOPEDIA_ENTRIES.length} сэдэв
        </p>
      </div>

      {/* Search & Category Filter Controls */}
      <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative w-full lg:max-w-sm">
          <label htmlFor="encyclopedia-search" className="sr-only">
            Мэдлэгийн сангаас хайх
          </label>
          <Search
            className="w-4 h-4 text-[#6B5E53] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="encyclopedia-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Жишээ нь: Уурга, Отор, Тооно..."
            className="w-full pl-10 pr-10 py-2.5 text-sm bg-[#FDFBF7] border border-[#D8CEBC] rounded-lg text-[#1F1A17] placeholder:text-[#8B7D70] focus:outline-none focus:border-[#1D4E89]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Хайлтыг цэвэрлэх"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6B5E53] hover:text-[#1F1A17] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EFE9DC] rounded-lg border border-[#E2D9C8]">
          <button
            type="button"
            onClick={() => setCategory('Бүгд')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              category === 'Бүгд' ? 'bg-white text-[#1F1A17] shadow-sm' : 'text-[#594D42] hover:text-[#1F1A17]'
            }`}
          >
            Бүгд
          </button>
          {ENCYCLOPEDIA_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                category === cat ? 'bg-white text-[#1F1A17] shadow-sm' : 'text-[#594D42] hover:text-[#1F1A17]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Master-Detail Layout */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Entry List */}
        <div className="lg:col-span-7 space-y-3">
          {filtered.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#FDFBF7] border border-[#E2D9C8] text-center">
              <p className="font-display text-2xl font-bold text-[#1F1A17]">
                Илэрц олдсонгүй
              </p>
              <p className="mt-2 text-sm text-[#594D42]">
                “{query}” гэсэн хайлтад тохирох өгүүлэл олдсонгүй. Өөр түлхүүр үгээр хайж үзнэ үү.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('Бүгд');
                }}
                className="mt-4 px-4 py-2 text-xs font-semibold bg-[#1D4E89] text-white rounded-lg hover:bg-[#163C6B] cursor-pointer"
              >
                Бүх сэдвийг харуулах
              </button>
            </div>
          ) : (
            filtered.map((entry) => {
              const isSelected = selectedEntry?.id === entry.id;
              const isRead = learnedIds.includes(entry.id);
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => handleSelectEntry(entry)}
                  className={`w-full text-left p-5 rounded-xl border transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[#FDFBF7] border-[#1D4E89] shadow-sm'
                      : 'bg-[#FDFBF7] border-[#E2D9C8] hover:border-[#B5A895]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#6B5E53]">
                    <span>{entry.category}</span>
                    {isRead && (
                      <span className="inline-flex items-center gap-1 text-[#3A6B4C] font-semibold">
                        <Check className="w-3.5 h-3.5" />
                        Уншсан
                      </span>
                    )}
                  </div>
                  <h2 className="mt-1 font-display text-xl font-bold text-[#1F1A17]">
                    {entry.title}
                  </h2>
                  <p className="mt-1 text-sm text-[#4E4339] leading-relaxed">{entry.shortDesc}</p>
                </button>
              );
            })
          )}
        </div>

        {/* Sticky Detail Reader */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          {selectedEntry ? (
            <article className="p-6 sm:p-7 rounded-2xl bg-[#FDFBF7] border border-[#E2D9C8]">
              <div className="flex items-center justify-between gap-2 text-xs text-[#6B5E53]">
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-[#1D4E89]" />
                  {selectedEntry.category}
                </span>
                <span>{selectedEntry.relatedTerms.join(' · ')}</span>
              </div>

              <h2 className="mt-2 font-display text-3xl font-bold text-[#1F1A17]">
                {selectedEntry.title}
              </h2>

              <p className="mt-4 text-base text-[#3D342C] leading-relaxed">
                {selectedEntry.fullText}
              </p>

              <div className="mt-6 p-4 rounded-xl bg-[#EFE9DC] border border-[#DED4C3]">
                <p className="text-xs font-semibold text-[#8A5A32]">Онцлох баримт</p>
                <p className="mt-1 text-sm text-[#1F1A17] leading-relaxed">
                  {selectedEntry.keyFact}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onToggleLearned(selectedEntry.id)}
                className={`mt-6 w-full py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                  learnedIds.includes(selectedEntry.id)
                    ? 'bg-[#3A6B4C] text-white hover:bg-[#2F573D]'
                    : 'bg-[#1D4E89] text-white hover:bg-[#163C6B]'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>
                  {learnedIds.includes(selectedEntry.id)
                    ? 'Уншсан гэж тэмдэглэсэн'
                    : 'Уншсан гэж тэмдэглэх'}
                </span>
              </button>
            </article>
          ) : (
            <div className="p-8 rounded-2xl bg-[#FDFBF7] border border-[#E2D9C8] text-center text-sm text-[#594D42]">
              Зүүн талаас өгүүлэл сонгож дэлгэрэнгүйг уншина уу.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
