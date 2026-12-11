import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Film } from 'lucide-react';
import { useApp } from '../context/AppContext';
import CategoryPills from '../components/CategoryPills';
import VideoCard from '../components/VideoCard';
import ShortsShelf from '../components/ShortsShelf';

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { visibleVideos } = useApp();

  const selectedCategory = searchParams.get('category') || 'All';

  const handleSelectCategory = (category) => {
    if (category === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category });
    }
  };

  const filteredVideos = useMemo(() => {
    if (selectedCategory === 'All') return visibleVideos;
    if (selectedCategory === 'Live') return visibleVideos.filter((v) => v.isLive);
    return visibleVideos.filter((v) => v.category === selectedCategory);
  }, [visibleVideos, selectedCategory]);

  const topRow = filteredVideos.slice(0, 8);
  const bottomRow = filteredVideos.slice(8);

  return (
    <div className="pb-16">
      <CategoryPills selected={selectedCategory} onSelect={handleSelectCategory} />

      <div className="px-4 sm:px-6 pt-2">
        {filteredVideos.length === 0 ? (
          <div className="py-20 text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-[var(--yt-surface)] flex items-center justify-center mb-4">
              <Film className="w-8 h-8 text-[var(--yt-text-secondary)]" />
            </div>
            <h2 className="text-lg font-medium mb-1">No videos in “{selectedCategory}” yet</h2>
            <p className="text-sm text-[var(--yt-text-secondary)] mb-4">
              Try another category or upload your own video in Creator Studio.
            </p>
            <button
              type="button"
              onClick={() => handleSelectCategory('All')}
              className="px-4 py-2 rounded-full bg-[var(--yt-chip-active-bg)] text-[var(--yt-chip-active-text)] text-sm font-medium cursor-pointer"
            >
              Show all videos
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
              {topRow.map((video) => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>

            {selectedCategory === 'All' && <ShortsShelf />}

            {bottomRow.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8 mt-6">
                {bottomRow.map((video) => (
                  <VideoCard key={video.id} video={video} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
