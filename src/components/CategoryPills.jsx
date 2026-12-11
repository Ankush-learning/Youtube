import { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CATEGORIES } from '../data/categories';

export default function CategoryPills({ selected, onSelect }) {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, []);

  const scrollBy = (delta) => {
    scrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <div className="sticky top-14 z-20 bg-[var(--yt-header-bg)] backdrop-blur-md px-4 sm:px-6 py-3">
      <div className="relative flex items-center">
        {canScrollLeft && (
          <div className="absolute left-0 top-0 bottom-0 flex items-center pr-6 bg-gradient-to-r from-[var(--yt-bg)] via-[var(--yt-bg)] to-transparent z-10">
            <button
              type="button"
              onClick={() => scrollBy(-260)}
              className="w-8 h-8 rounded-full hover:bg-[var(--yt-surface)] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Scroll categories left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        )}

        <div
          ref={scrollRef}
          onScroll={checkScroll}
          className="flex items-center gap-2.5 overflow-x-auto no-scrollbar scroll-smooth w-full"
        >
          {CATEGORIES.map((cat) => {
            const active = selected === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelect(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  active
                    ? 'bg-[var(--yt-chip-active-bg)] text-[var(--yt-chip-active-text)]'
                    : 'bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] text-[var(--yt-text)]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {canScrollRight && (
          <div className="absolute right-0 top-0 bottom-0 flex items-center pl-6 bg-gradient-to-l from-[var(--yt-bg)] via-[var(--yt-bg)] to-transparent z-10">
            <button
              type="button"
              onClick={() => scrollBy(260)}
              className="w-8 h-8 rounded-full hover:bg-[var(--yt-surface)] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Scroll categories right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
