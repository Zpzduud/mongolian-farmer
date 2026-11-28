import React, { useMemo, useState } from 'react';
import { ArrowRight, Award, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { QUIZ_QUESTIONS, type QuizQuestion } from '../data/quiz';
import { evaluateQuizRank } from '../utils/learning';
import { soundFX } from '../utils/sound';

interface QuizSectionProps {
  bestScore: number;
  quizAttempts: number;
  onCompleteQuiz: (score: number, total: number) => void;
}

type QuizCategoryFilter = 'Бүгд' | QuizQuestion['category'];

export function QuizSection({ bestScore, quizAttempts, onCompleteQuiz }: QuizSectionProps) {
  const [category, setCategory] = useState<QuizCategoryFilter>('Бүгд');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const questions = useMemo(() => {
    if (category === 'Бүгд') return QUIZ_QUESTIONS;
    return QUIZ_QUESTIONS.filter((q) => q.category === category);
  }, [category]);

  const activeQuestion = questions[currentIndex];
  const isAnswered = selectedOption !== null;
  const isCorrect = isAnswered && selectedOption === activeQuestion?.correctIndex;

  const handleSelectCategory = (cat: QuizCategoryFilter) => {
    setCategory(cat);
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
  };

  const handleChooseOption = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    if (idx === activeQuestion.correctIndex) {
      setScore((prev) => prev + 1);
      soundFX.playPickup();
    } else {
      soundFX.playHit();
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 >= questions.length) {
      setFinished(true);
      onCompleteQuiz(score, questions.length);
      soundFX.playVictory();
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
  };

  const rankResult = evaluateQuizRank(score, questions.length);

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2D9C8] pb-6">
        <div>
          <p className="text-xs font-medium tracking-widest uppercase text-[#8A5A32]">
            Танин мэдэхүйн шалгалт
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#1F1A17]">
            Малчны мэдлэгийн сорил
          </h1>
          <p className="mt-2 text-base text-[#4E4339]">
            Нүүдэлчдийн соёл, таван хошуу мал, гэрийн ёс дэгийн талаарх мэдлэгээ шалгаарай.
          </p>
        </div>

        <div className="text-sm text-[#594D42] font-mono-num shrink-0">
          <p>Дээд оноо: {bestScore} / {QUIZ_QUESTIONS.length}</p>
          <p className="text-xs text-[#7A6A5C]">Нийт оролдлого: {quizAttempts}</p>
        </div>
      </div>

      {/* Category Filter */}
      <div className="mt-6 flex flex-wrap items-center gap-1.5 p-1 bg-[#EFE9DC] rounded-lg border border-[#E2D9C8]">
        {(['Бүгд', 'Таван мал', 'Монгол гэр', 'Улирал ба Ахуй', 'Ёс заншил'] as QuizCategoryFilter[]).map(
          (cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleSelectCategory(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                category === cat ? 'bg-white text-[#1F1A17] shadow-sm' : 'text-[#594D42] hover:text-[#1F1A17]'
              }`}
            >
              {cat}
            </button>
          )
        )}
      </div>

      {!finished && activeQuestion ? (
        <div className="mt-8 p-6 sm:p-8 rounded-2xl bg-[#FDFBF7] border border-[#E2D9C8]">
          <div className="flex items-center justify-between gap-4 text-xs text-[#6B5E53]">
            <span>{activeQuestion.category}</span>
            <span className="font-mono-num font-semibold">
              Асуулт {currentIndex + 1} / {questions.length} · Оноо: {score}
            </span>
          </div>

          <div className="mt-3 h-1.5 bg-[#EAE2D3] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1D4E89] transition-all duration-200"
              style={{ width: `${((currentIndex + (isAnswered ? 1 : 0)) / questions.length) * 100}%` }}
            />
          </div>

          <h2 className="mt-6 font-display text-2xl sm:text-3xl font-bold text-[#1F1A17] leading-snug">
            {activeQuestion.question}
          </h2>

          <div className="mt-6 space-y-3">
            {activeQuestion.options.map((opt, idx) => {
              const isThisSelected = selectedOption === idx;
              const isThisCorrect = idx === activeQuestion.correctIndex;

              let btnStyle =
                'bg-white border-[#D8CEBC] text-[#1F1A17] hover:border-[#1D4E89] hover:bg-[#F5F7FA]';
              if (isAnswered) {
                if (isThisCorrect) {
                  btnStyle = 'bg-[#EDF5EF] border-[#3A6B4C] text-[#1F3A28]';
                } else if (isThisSelected && !isThisCorrect) {
                  btnStyle = 'bg-[#FDF0ED] border-[#B91C1C] text-[#7F1D1D]';
                } else {
                  btnStyle = 'bg-[#F8F4EC] border-[#E2D9C8] text-[#7A6A5C]';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleChooseOption(idx)}
                  className={`w-full text-left p-4 rounded-xl border text-sm sm:text-base font-medium transition-colors duration-150 flex items-center justify-between gap-3 ${
                    isAnswered ? 'cursor-default' : 'cursor-pointer'
                  } ${btnStyle}`}
                >
                  <span>{opt}</span>
                  {isAnswered && isThisCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-[#3A6B4C] shrink-0" />
                  )}
                  {isAnswered && isThisSelected && !isThisCorrect && (
                    <XCircle className="w-5 h-5 text-[#B91C1C] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="mt-6 p-5 rounded-xl bg-[#EFE9DC] border border-[#DED4C3]">
              <p className={`text-sm font-bold ${isCorrect ? 'text-[#2D5A3D]' : 'text-[#9A3412]'}`}>
                {isCorrect ? 'Зөв хариуллаа!' : 'Анхаараарай — Зөв тайлбар:'}
              </p>
              <p className="mt-1.5 text-sm text-[#3D342C] leading-relaxed">
                {activeQuestion.explanation}
              </p>
              <button
                type="button"
                onClick={handleNext}
                className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4E89] hover:bg-[#163C6B] rounded-lg transition-colors cursor-pointer"
              >
                <span>
                  {currentIndex + 1 >= questions.length ? 'Дүн харах' : 'Дараагийн асуулт'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-8 p-8 rounded-2xl bg-[#FDFBF7] border border-[#E2D9C8] text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#EFE9DC] flex items-center justify-center text-[#1D4E89]">
            <Award className="w-7 h-7" />
          </div>
          <p className="mt-4 text-xs font-medium tracking-widest uppercase text-[#8A5A32]">
            Сорилын дүн
          </p>
          <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-[#1F1A17]">
            {rankResult.title}
          </h2>
          <p className="mt-3 font-mono-num text-2xl font-bold text-[#1D4E89]">
            {score} / {questions.length} ({rankResult.percent}%)
          </p>
          <p className="mt-3 text-base text-[#4E4339] max-w-lg mx-auto leading-relaxed">
            {rankResult.message}
          </p>

          <button
            type="button"
            onClick={handleRestart}
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1D4E89] hover:bg-[#163C6B] rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Дахин сорил өгөх</span>
          </button>
        </div>
      )}
    </section>
  );
}
