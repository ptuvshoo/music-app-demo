import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiX, FiMusic, FiTrash2 } from 'react-icons/fi';
import { useAudioPlayerContext } from '@/context/audioPlayerContext';
import { QueueItem } from './QueueItem';
import { Button } from './button';
import { cn, getImageUrl } from '@/utils';

interface QueueSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QueueSidebar: React.FC<QueueSidebarProps> = ({ isOpen, onClose }) => {
  const {
    currentTrack,
    isPlaying,
    queue,
    playTrack,
    removeFromQueue,
    reorderQueue,
    clearQueue,
  } = useAudioPlayerContext();

  const handleMoveUp = (index: number) => {
    if (index > 0) {
      reorderQueue(index, index - 1);
    }
  };

  const handleMoveDown = (index: number) => {
    if (index < queue.length - 1) {
      reorderQueue(index, index + 1);
    }
  };

  const handlePlay = (track: typeof queue[0]) => {
    playTrack(track);
  };

  const handleRemove = (trackId: string) => {
    removeFromQueue(trackId);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={onClose}
          />
          {/* Sidebar */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className={cn(
              "fixed top-0 right-0 h-full w-full sm:w-96 bg-white dark:bg-gray-900",
              "shadow-2xl z-50 flex flex-col"
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <FiMusic className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Queue
                </h2>
                {queue.length > 0 && (
                  <span className="px-2 py-0.5 text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full">
                    {queue.length}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {queue.length > 0 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400"
                    onClick={clearQueue}
                    title="Clear queue"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={onClose}
                  title="Close queue"
                >
                  <FiX className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {/* Current track section */}
              {currentTrack && (
                <div className="mb-6">
                  <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                    Now Playing
                  </h3>
                  <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center gap-3">
                      {currentTrack.poster_path && (
                        <img
                          src={getImageUrl(currentTrack.poster_path)}
                          alt={currentTrack.title || currentTrack.name}
                          className="w-16 h-16 rounded-lg object-cover shadow-md"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-base text-gray-900 dark:text-white truncate">
                          {currentTrack.title || currentTrack.name || 'Unknown Track'}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                          {currentTrack.artist || 'Unknown Artist'}
                        </p>
                        {isPlaying && (
                          <div className="flex items-center gap-2 mt-2">
                            <div className="flex gap-1">
                              <div className="w-1 h-4 bg-blue-600 rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
                              <div className="w-1 h-6 bg-blue-600 rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
                              <div className="w-1 h-4 bg-blue-600 rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
                            </div>
                            <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                              Playing
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Queue list */}
              <div>
                {queue.length > 0 ? (
                  <>
                    <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                      Up Next
                    </h3>
                    <div className="space-y-2">
                      {queue.map((track, index) => (
                        <QueueItem
                          key={`${track.id}-${index}`}
                          track={track}
                          index={index}
                          totalItems={queue.length}
                          onPlay={handlePlay}
                          onRemove={handleRemove}
                          onMoveUp={handleMoveUp}
                          onMoveDown={handleMoveDown}
                        />
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-64 text-center">
                    <FiMusic className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
                    <p className="text-gray-500 dark:text-gray-400 font-medium mb-1">
                      Queue is empty
                    </p>
                    <p className="text-sm text-gray-400 dark:text-gray-500">
                      Add songs to see them here
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

