import React from 'react';
import { FiPlay, FiX, FiChevronUp, FiChevronDown, FiMusic } from 'react-icons/fi';
import { ITrack } from '@/types';
import { getImageUrl, cn } from '@/utils';
import { Button } from './button';

interface QueueItemProps {
  track: ITrack;
  index: number;
  isCurrentTrack?: boolean;
  isPlaying?: boolean;
  totalItems: number;
  onPlay: (track: ITrack) => void;
  onRemove: (trackId: string) => void;
  onMoveUp?: (index: number) => void;
  onMoveDown?: (index: number) => void;
}

export const QueueItem: React.FC<QueueItemProps> = ({
  track,
  index,
  isCurrentTrack = false,
  isPlaying = false,
  totalItems,
  onPlay,
  onRemove,
  onMoveUp,
  onMoveDown,
}) => {
  const displayTitle = track.title || track.name || 'Unknown Track';
  const displayArtist = track.artist || 'Unknown Artist';
  const duration = track.duration ? Math.floor(track.duration / 1000) : 0;
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div
      className={cn(
        "group flex items-center gap-3 p-3 rounded-lg transition-all duration-200",
        "hover:bg-gray-100 dark:hover:bg-gray-800",
        isCurrentTrack && "bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800"
      )}
    >
      {/* Track artwork */}
      <div className="relative flex-shrink-0">
        {track.poster_path ? (
          <img
            src={getImageUrl(track.poster_path)}
            alt={displayTitle}
            className="w-12 h-12 rounded-md object-cover"
          />
        ) : (
          <div className="w-12 h-12 rounded-md bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
            <FiMusic className="w-6 h-6 text-gray-400" />
          </div>
        )}
        {isCurrentTrack && isPlaying && (
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse" />
        )}
      </div>

      {/* Track info */}
      <div className="flex-1 min-w-0">
        <p
          className={cn(
            "font-medium text-sm truncate",
            isCurrentTrack
              ? "text-blue-700 dark:text-blue-300"
              : "text-gray-900 dark:text-white"
          )}
        >
          {displayTitle}
        </p>
        <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
          {displayArtist}
        </p>
        {isCurrentTrack && (
          <p className="text-xs text-blue-600 dark:text-blue-400 mt-0.5">Now Playing</p>
        )}
      </div>

      {/* Duration */}
      {duration > 0 && (
        <div className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">
          {formatTime(duration)}
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {/* Move up */}
        {onMoveUp && index > 0 && (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => onMoveUp(index)}
            title="Move up"
          >
            <FiChevronUp className="w-4 h-4" />
          </Button>
        )}

        {/* Move down */}
        {onMoveDown && index < totalItems - 1 && (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => onMoveDown(index)}
            title="Move down"
          >
            <FiChevronDown className="w-4 h-4" />
          </Button>
        )}

        {/* Play */}
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => onPlay(track)}
          title="Play now"
        >
          <FiPlay className="w-4 h-4" />
        </Button>

        {/* Remove */}
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
          onClick={() => onRemove(track.id)}
          title="Remove from queue"
        >
          <FiX className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

