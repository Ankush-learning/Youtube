import { Link } from 'react-router-dom';
import { Flame, ArrowRight } from 'lucide-react';
import { SHORTS } from '../data/shorts';
import { formatViews } from '../utils/format';

export default function ShortsShelf() {
  return (
    <section className="my-8 border-y border-[var(--yt-border)] py-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#FF0000] flex items-center justify-center">
            <Flame className="w-4 h-4 text-white fill-white" />
          </div>
          <h2 className="text-lg font-bold tracking-tight">Shorts</h2>
        </div>
        <Link
          to="/shorts"
          className="text-xs font-medium text-blue-400 hover:underline flex items-center gap-1"
        >
          View all
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {SHORTS.map((short) => (
          <Link key={short.id} to={`/shorts?v=${short.id}`} className="group block">
            <div className="aspect-[9/16] rounded-xl overflow-hidden bg-[var(--yt-surface)] relative">
              <img
                src={short.poster}
                alt={short.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 to-transparent" />
            </div>
            <h3 className="mt-2 text-sm font-medium leading-snug line-clamp-2 group-hover:text-[var(--yt-text)]">
              {short.title}
            </h3>
            <p className="mt-0.5 text-xs text-[var(--yt-text-secondary)]">
              {formatViews(short.views)} views
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
