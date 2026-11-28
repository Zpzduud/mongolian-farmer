import React from 'react';
import { ArrowRight, BookOpen, Compass, Gamepad2, Award } from 'lucide-react';
import { AlkhanKheeDivider, SteppeImage } from './AlkhanKheeDivider';
import type { AppSectionId } from './Navbar';

interface HomeSectionProps {
  onNavigate: (section: AppSectionId) => void;
  progressPercent: number;
  completedItems: number;
  totalItems: number;
  rankTitle: string;
}

export function HomeSection({
  onNavigate,
  progressPercent,
  completedItems,
  totalItems,
  rankTitle,
}: HomeSectionProps) {
  return (
    <div>
      {/* Editorial Hero Split */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-10 lg:pt-12 lg:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-widest uppercase text-[#8A5A32]">
              Нүүдэлчдийн өв соёл · Танин мэдэхүйн цахим аялал
            </p>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.1] text-[#1F1A17]">
              Монгол Малчны Ухаан ба Талын Амьдрал
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#4E4339] leading-relaxed max-w-xl">
              Таван хошуу мал сүрэг, дөрвөн улирлын нүүдэл, Монгол гэрийн нарийн дэг жаяг, уламжлалт багаж хэрэгсэл болон пиксел тоглоомоор дамжуулан нүүдэлчин соёлын ертөнцтэй танилцаарай.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('livestock')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1D4E89] hover:bg-[#163C6B] rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4E89]"
              >
                <span>Аяллаа эхлүүлэх</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('games')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#1F1A17] bg-[#EFE9DC] hover:bg-[#E4DCCB] border border-[#D8CEBC] rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer"
              >
                <Gamepad2 className="w-4 h-4 text-[#A65E2E]" />
                <span>Пиксел тоглоом тоглох</span>
              </button>
            </div>

            {/* Clean unboxed progress summary */}
            <div className="mt-8 pt-6 border-t border-[#E2D9C8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[#6B5E53]">Таны одоогийн цол</p>
                <p className="text-sm font-semibold text-[#1F1A17]">{rankTitle}</p>
              </div>
              <div className="w-full sm:w-52">
                <div className="flex items-center justify-between text-xs text-[#594D42] mb-1.5">
                  <span>Суралцах ахиц</span>
                  <span className="font-mono-num font-semibold">
                    {completedItems}/{totalItems} ({progressPercent}%)
                  </span>
                </div>
                <div className="h-2 bg-[#E5DDD0] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1D4E89] transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-72 sm:h-96 lg:h-full min-h-[340px] rounded-2xl overflow-hidden border border-[#DED4C3] bg-[#EFE9DC]">
              <SteppeImage
                src="/src/assets/images/hero_mongolian_steppe_1795849000030.jpg"
                alt="Монгол тал нутаг, цагаан гэр болон адуун сүрэг"
                fallbackTitle="Монгол тал нутгийн зураглал"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 sm:p-6">
                <p className="text-xs text-white/80">Хөдөө талын зуслан · Монгол орон</p>
                <p className="mt-1 font-display text-xl sm:text-2xl font-semibold text-white">
                  Тэнгэр газартай зохицон амьдрахуй
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Column Quick Journey Strip below the hero split */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('livestock')}
            className="text-left p-5 rounded-xl bg-[#FDFBF7] border border-[#E2D9C8] hover:border-[#1D4E89] transition-colors duration-150 cursor-pointer group"
          >
            <p className="text-xs text-[#6B5E53]">01 · Сүргийн эрдэнэ</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#1F1A17] group-hover:text-[#1D4E89] transition-colors">
              Таван хошуу мал
            </p>
            <p className="mt-1.5 text-sm text-[#594D42]">
              Адуу, тэмээ, үхэр, хонь, ямааны онцлог ба насны нэршил
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('nomadic')}
            className="text-left p-5 rounded-xl bg-[#FDFBF7] border border-[#E2D9C8] hover:border-[#1D4E89] transition-colors duration-150 cursor-pointer group"
          >
            <p className="text-xs text-[#6B5E53]">02 · Жилийн тойрог</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#1F1A17] group-hover:text-[#1D4E89] transition-colors">
              Улирал ба Монгол гэр
            </p>
            <p className="mt-1.5 text-sm text-[#594D42]">
              Дөрвөн улирлын нүүдэл, гэрийн бүтэц болон багаж хэрэгсэл
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('encyclopedia')}
            className="text-left p-5 rounded-xl bg-[#FDFBF7] border border-[#E2D9C8] hover:border-[#1D4E89] transition-colors duration-150 cursor-pointer group"
          >
            <p className="text-xs text-[#6B5E53]">03 · Тайлбар толь</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#1F1A17] group-hover:text-[#1D4E89] transition-colors">
              Мэдлэгийн сан
            </p>
            <p className="mt-1.5 text-sm text-[#594D42]">
              Нүүдэлчин соёлын 16 үндсэн ойлголтыг хайж судлах
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('games')}
            className="text-left p-5 rounded-xl bg-[#FDFBF7] border border-[#E2D9C8] hover:border-[#1D4E89] transition-colors duration-150 cursor-pointer group"
          >
            <p className="text-xs text-[#6B5E53]">04 · Интерактив</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#1F1A17] group-hover:text-[#1D4E89] transition-colors">
              2D Пиксел тоглоом
            </p>
            <p className="mt-1.5 text-sm text-[#594D42]">
              Сүрэг хамгаалах, уурга шүүрэх болон шагай наадах
            </p>
          </button>
        </div>
      </section>

      <AlkhanKheeDivider />

      {/* Editorial Feature Spotlight: Three Pillars of Herder Culture */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-widest uppercase text-[#8A5A32]">
            Соёлын тулгуур багана
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#1F1A17]">
            Нүүдэлчин амьдралын гурван эрдэнэ
          </h2>
          <p className="mt-3 text-base text-[#4E4339] leading-relaxed">
            Байгалийн хуулийг сөрөх бус дагаж амьдрах Монгол малчны амьдралын хэв маяг нь орон сууц, мал сүрэг, өв соёлын нарийн уялдаа холбоон дээр тогтдог.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <article className="bg-[#FDFBF7] rounded-2xl border border-[#E2D9C8] overflow-hidden flex flex-col">
            <div className="aspect-[4/3] overflow-hidden bg-[#EFE9DC]">
              <SteppeImage
                src="/src/assets/images/nomadic_ger_interior_1795849002082.jpg"
                alt="Монгол гэрийн дотор тал, тооно, багана"
                fallbackTitle="Монгол гэрийн дотоод зохион байгуулалт"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs text-[#6B5E53]">Орон сууцны ухаан · Бүлэг 1</p>
                <h3 className="mt-1 font-display text-2xl font-bold text-[#1F1A17]">
                  Монгол гэрийн ертөнц
                </h3>
                <p className="mt-2 text-sm text-[#4E4339] leading-relaxed">
                  Нэг цагийн дотор барьж буулгаж болдог, салхи шуурганд тэсвэртэй, нарны цаг болон дотоод ёс дэгийг агуулсан төгс хийц.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('nomadic')}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4E89] hover:underline cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span>Гэрийн бүтцийг судлах</span>
              </button>
            </div>
          </article>

          <article className="bg-[#FDFBF7] rounded-2xl border border-[#E2D9C8] overflow-hidden flex flex-col">
            <div className="aspect-[4/3] overflow-hidden bg-[#EFE9DC]">
              <SteppeImage
                src="/src/assets/images/traditional_dairy_aaruul_1795849002646.jpg"
                alt="Ааруул, айраг болон морин хуур"
                fallbackTitle="Цагаан идээ ба Өв соёл"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs text-[#6B5E53]">Хүнс ба Зочломтгой зан · Бүлэг 2</p>
                <h3 className="mt-1 font-display text-2xl font-bold text-[#1F1A17]">
                  Цагаан идээний соёл
                </h3>
                <p className="mt-2 text-sm text-[#4E4339] leading-relaxed">
                  Өрөм, ааруул, айраг, ээзгий нь халуун зун болон хатуу өвлийг давах шим тэжээлт хүнс төдийгүй ариун сэтгэлийн бэлгэдэл юм.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('encyclopedia')}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4E89] hover:underline cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>Мэдлэгийн сангаас унших</span>
              </button>
            </div>
          </article>

          <article className="bg-[#FDFBF7] rounded-2xl border border-[#E2D9C8] overflow-hidden flex flex-col">
            <div className="aspect-[4/3] overflow-hidden bg-[#EFE9DC]">
              <SteppeImage
                src="/src/assets/images/winter_herder_steppe_1795849002590.jpg"
                alt="Өвлийн тал нутагт мал хариулж яваа Монгол малчин"
                fallbackTitle="Өвлийн мал хариулга"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs text-[#6B5E53]">Тэсвэр хатуужил · Бүлэг 3</p>
                <h3 className="mt-1 font-display text-2xl font-bold text-[#1F1A17]">
                  Өвөл хаврын сорилт
                </h3>
                <p className="mt-2 text-sm text-[#4E4339] leading-relaxed">
                  Цас мөстэй өвөлжөөнд сүргээ эсэн мэнд онд оруулж, хавар төл малаа өлгийдөн авах нь малчин хүний хамгийн эрхэм эрдэм билээ.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4E89] hover:underline cursor-pointer"
              >
                <Award className="w-4 h-4" />
                <span>Мэдлэгээ сорих</span>
              </button>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
