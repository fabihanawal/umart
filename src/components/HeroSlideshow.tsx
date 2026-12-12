import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatNumberBn } from '../lib/utils';

export function HeroSlideshow() {
  const { slides, news } = useStore();
  const activeSlides = useMemo(
    () => slides.filter((s) => s.active).sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0)),
    [slides]
  );

  // Randomize active news order once per load so moving news feels fresh and dynamic
  const randomizedNews = useMemo(() => {
    const active = news.filter((n) => n.active);
    const copy = [...active];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [news]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (currentIndex >= activeSlides.length) {
      setCurrentIndex(0);
    }
  }, [activeSlides.length, currentIndex]);

  useEffect(() => {
    if (activeSlides.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [activeSlides.length, isPaused]);

  const currentSlide = activeSlides[currentIndex] || activeSlides[0];

  const handlePrev = () => {
    if (activeSlides.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  };

  const handleNext = () => {
    if (activeSlides.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
  };

  if (activeSlides.length === 0 && randomizedNews.length === 0) return null;

  return (
    <section aria-label="হাইলাইট স্লাইডশো ও আপডেট নিউজ" className="bg-[#FAFAFA]">
      {currentSlide && (
        <div
          className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="relative rounded-2xl overflow-hidden border border-[#E7E5DE] bg-[#1A1A1A] min-h-[300px] sm:min-h-[380px] lg:min-h-[420px]">
            {/* Background Slide Image */}
            <img
              key={currentSlide.id}
              src={currentSlide.imageUrl}
              alt={currentSlide.title}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-80 transition-opacity duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#1A1A1A]/90 via-[#1A1A1A]/65 to-[#1A1A1A]/20" />

            {/* Slide Content */}
            <div className="relative z-10 h-full min-h-[300px] sm:min-h-[380px] lg:min-h-[420px] flex flex-col justify-between p-6 sm:p-10 lg:p-12 max-w-2xl text-white">
              <div className="space-y-3 my-auto">
                {currentSlide.badge && (
                  <p className="text-xs font-semibold tracking-wider text-[#D4AF37]">
                    {currentSlide.badge}
                  </p>
                )}
                <h2 className="font-serif text-2xl sm:text-4xl font-bold leading-tight text-balance">
                  {currentSlide.title}
                </h2>
                <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-xl">
                  {currentSlide.subtitle}
                </p>

                {currentSlide.ctaLabel && (
                  <div className="pt-2">
                    {currentSlide.ctaLink.startsWith('/') ? (
                      <Link
                        to={currentSlide.ctaLink}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D4AF37] text-[#1A1A1A] text-sm font-semibold hover:bg-white transition-colors"
                      >
                        <span>{currentSlide.ctaLabel}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    ) : (
                      <a
                        href={currentSlide.ctaLink || '#catalog'}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D4AF37] text-[#1A1A1A] text-sm font-semibold hover:bg-white transition-colors"
                      >
                        <span>{currentSlide.ctaLabel}</span>
                        <ArrowRight className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* Slide Controls */}
              {activeSlides.length > 1 && (
                <div className="flex items-center justify-between pt-4">
                  <div className="flex items-center gap-2">
                    {activeSlides.map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => setCurrentIndex(idx)}
                        aria-label={`স্লাইড ${formatNumberBn(idx + 1)} দেখুন`}
                        className={`h-2 rounded-full transition-all ${
                          idx === currentIndex
                            ? 'w-7 bg-[#D4AF37]'
                            : 'w-2 bg-white/40 hover:bg-white/75'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="পূর্ববর্তী স্লাইড"
                      className="p-2 rounded-lg bg-black/45 border border-white/20 text-white hover:bg-white hover:text-[#1A1A1A] transition-colors"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="পরবর্তী স্লাইড"
                      className="p-2 rounded-lg bg-black/45 border border-white/20 text-white hover:bg-white hover:text-[#1A1A1A] transition-colors"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Smooth Moving News Ticker directly below Slideshow */}
      {randomizedNews.length > 0 && (
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2">
          <div className="bg-white border border-[#E7E5DE] rounded-xl overflow-hidden flex items-center h-11">
            <div className="bg-[#1A1A1A] text-[#D4AF37] px-3.5 h-full flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 z-10">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>আপডেট ও আপকামিং</span>
            </div>

            <div className="umart-marquee-wrap flex-1 overflow-hidden relative">
              <div className="umart-marquee-track items-center gap-10 px-4">
                {[...randomizedNews, ...randomizedNews].map((item, idx) => (
                  <span
                    key={`${item.id}-${idx}`}
                    className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#1A1A1A] whitespace-nowrap"
                  >
                    <span
                      className={`font-semibold ${
                        item.type === 'upcoming' ? 'text-[#B59024]' : 'text-[#15803D]'
                      }`}
                    >
                      [{item.type === 'upcoming' ? 'আপকামিং' : 'আপডেট'}]
                    </span>
                    <span>{item.text}</span>
                    <span aria-hidden="true" className="text-[#E7E5DE] pl-4">
                      ·
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
