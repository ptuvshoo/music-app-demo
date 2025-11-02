import { useState, useCallback, useRef, useEffect } from 'react';
import { ITrack } from '@/types';
import { mcpAudioService, PreviewTrack as _PreviewTrack } from '@/services/MCPAudioService';

interface AudioPlayerState {
  currentTrack: ITrack | null;
  isPlaying: boolean;
  progress: number;
  volume: number;
  isShuffled: boolean;
  repeatMode: 'off' | 'one' | 'all';
  isMinimized: boolean;
  queue: ITrack[];
}

export const useAudioPlayer = () => {
  const [state, setState] = useState<AudioPlayerState>({
    currentTrack: null,
    isPlaying: false,
    progress: 0,
    volume: 80,
    isShuffled: false,
    repeatMode: 'off',
    isMinimized: false,
    queue: [],
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const progressInterval = useRef<NodeJS.Timeout | null>(null);
  const simulationInterval = useRef<NodeJS.Timeout | null>(null);
  const playTrackRef = useRef<((track: ITrack) => Promise<void>) | null>(null);

  // Initialize audio element
  useEffect(() => {
    audioRef.current = new Audio();
    
    const audio = audioRef.current;
    
    const handleEnded = () => {
      setState(prev => {
        // Auto-advance to next track in queue if available
        if (prev.repeatMode === 'one') {
          // Repeat current track
          if (audioRef.current && prev.currentTrack?.preview_url) {
            audioRef.current.currentTime = 0;
            audioRef.current.play().catch(console.error);
            return { ...prev, progress: 0 };
          }
          return { ...prev, isPlaying: false, progress: 0 };
        } else if (prev.repeatMode === 'all' && prev.queue.length === 0 && prev.currentTrack) {
          // Repeat all - add current track back to queue
          if (audioRef.current && prev.currentTrack.preview_url) {
            audioRef.current.currentTime = 0;
            audioRef.current.play().catch(console.error);
            return { ...prev, progress: 0 };
          }
          return { ...prev, isPlaying: false, progress: 0 };
        } else if (prev.queue.length > 0) {
          // Play next track from queue
          const nextTrack = prev.queue[0];
          const newQueue = prev.queue.slice(1);
          // Remove from queue and play using ref
          if (playTrackRef.current) {
            setTimeout(() => {
              playTrackRef.current?.(nextTrack);
            }, 100);
          }
          return { ...prev, queue: newQueue, isPlaying: false, progress: 0 };
        }
        return { ...prev, isPlaying: false, progress: 0 };
      });
    };
    
    const handleLoadStart = () => {
      console.log('Audio loading started');
    };
    
    const handleCanPlay = () => {
      console.log('Audio can start playing');
    };
    
    const handleError = (e: Event) => {
      console.error('Audio error:', e);
      setState(prev => ({ ...prev, isPlaying: false }));
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('loadstart', handleLoadStart);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('loadstart', handleLoadStart);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('error', handleError);
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }
      if (simulationInterval.current) {
        clearInterval(simulationInterval.current);
      }
    };
  }, []);

  // Update progress
  useEffect(() => {
    if (state.isPlaying && audioRef.current) {
      progressInterval.current = setInterval(() => {
        const audio = audioRef.current;
        if (audio && audio.duration) {
          const currentProgress = (audio.currentTime / audio.duration) * 100;
          setState(prev => ({ ...prev, progress: currentProgress }));
        }
      }, 250); // Optimized for smoother UI - 4 updates per second
    } else {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
        progressInterval.current = null;
      }
      // Also clear simulation interval when not playing
      if (simulationInterval.current) {
        clearInterval(simulationInterval.current);
        simulationInterval.current = null;
      }
    }

    return () => {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }
      if (simulationInterval.current) {
        clearInterval(simulationInterval.current);
      }
    };
  }, [state.isPlaying]);

  const playTrack = useCallback(async (track: ITrack) => {
    // Remove track from queue if it's in there
    setState(prev => ({
      ...prev,
      queue: prev.queue.filter(t => t.id !== track.id)
    }));
    console.log('🎵 Playing track:', track.title || track.name);

    // Clear any existing simulation interval
    if (simulationInterval.current) {
      clearInterval(simulationInterval.current);
      simulationInterval.current = null;
    }

    // If it's the same track, just toggle play/pause
    if (state.currentTrack?.id === track.id) {
      setState(prev => ({ ...prev, isPlaying: !prev.isPlaying }));
      if (state.isPlaying) {
        audioRef.current?.pause();
        if (simulationInterval.current) {
          clearInterval(simulationInterval.current);
          simulationInterval.current = null;
        }
      } else {
        if (audioRef.current && state.currentTrack.preview_url) {
          audioRef.current.play().catch(console.error);
        }
      }
      return;
    }

    // Set new track immediately for responsive UI
    setState(prev => ({
      ...prev,
      currentTrack: track,
      isPlaying: true,
      progress: 0,
    }));

    try {
      // Check if track already has preview URL
      if ('preview_url' in track && track.preview_url) {
        console.log('✅ Track already has preview URL:', track.preview_url.substring(0, 50) + '...');
        var enhancedTrack = track;
      } else {
        // Try to enhance the track with MCP preview URL
        console.log('🔄 MCP: Enhancing track with preview URL...', track.name);
        var enhancedTrack = await mcpAudioService.enhanceTrackWithPreview(track);

        console.log('🎯 MCP: Enhancement result:', {
          trackName: enhancedTrack.name,
          hasPreviewUrl: !!enhancedTrack.preview_url,
          previewUrl: enhancedTrack.preview_url ? 'Available' : 'Not available'
        });
      }

      // Update the current track with enhanced data
      setState(prev => ({
        ...prev,
        currentTrack: enhancedTrack,
      }));

      // Load and play audio if preview URL is available
      if (audioRef.current && enhancedTrack.preview_url) {
        console.log('🎶 Loading real preview URL:', enhancedTrack.preview_url.substring(0, 50) + '...');
        console.log('🔧 AUDIO DEBUG: Full preview URL:', enhancedTrack.preview_url);

        // Enhanced audio debugging
        const audio = audioRef.current;
        audio.src = enhancedTrack.preview_url;
        audio.volume = state.volume / 100;

        console.log('🔧 AUDIO DEBUG: Audio element state:', {
          src: audio.src,
          volume: audio.volume,
          muted: audio.muted,
          readyState: audio.readyState,
          networkState: audio.networkState,
          canPlay: audio.readyState >= 3
        });

        // Add event listeners for detailed debugging
        const handleLoadedData = () => {
          console.log('✅ AUDIO DEBUG: Audio data loaded successfully');
          console.log('🔧 AUDIO DEBUG: Duration:', audio.duration, 'seconds');
        };

        const handleCanPlay = () => {
          console.log('✅ AUDIO DEBUG: Audio can play - ready state:', audio.readyState);
        };

        const handlePlay = () => {
          console.log('✅ AUDIO DEBUG: Play event fired - audio should be playing now');
          console.log('🔧 AUDIO DEBUG: Current time:', audio.currentTime, 'Paused:', audio.paused);
        };

        const handleError = (e: Event) => {
          console.error('❌ AUDIO DEBUG: Audio error event:', e);
          if (audio.error) {
            console.error('❌ AUDIO DEBUG: Audio error details:', {
              code: audio.error.code,
              message: audio.error.message
            });
          }
        };

        audio.addEventListener('loadeddata', handleLoadedData);
        audio.addEventListener('canplay', handleCanPlay);
        audio.addEventListener('play', handlePlay);
        audio.addEventListener('error', handleError);

        try {
          console.log('🎵 AUDIO DEBUG: Attempting to play...');
          const playPromise = await audio.play();
          console.log('✅ AUDIO DEBUG: Play promise resolved successfully:', playPromise);
          console.log('🔧 AUDIO DEBUG: After play() - paused:', audio.paused, 'currentTime:', audio.currentTime);
        } catch (error) {
          console.error('❌ AUDIO DEBUG: Play promise rejected:', error);
          console.error('❌ AUDIO DEBUG: Error details:', {
            name: (error as Error).name,
            message: (error as Error).message,
            audioSrc: audio.src,
            audioVolume: audio.volume,
            audioMuted: audio.muted
          });

          // Fall back to simulation if audio fails
          startSimulation();
        } finally {
          // Clean up event listeners
          setTimeout(() => {
            audio.removeEventListener('loadeddata', handleLoadedData);
            audio.removeEventListener('canplay', handleCanPlay);
            audio.removeEventListener('play', handlePlay);
            audio.removeEventListener('error', handleError);
          }, 5000);
        }
      } else {
        console.log('⚠️ No preview URL available - using simulation');
        startSimulation();
      }
    } catch (error) {
      console.error('❌ MCP service error, falling back to simulation:', error);
      startSimulation();
    }

    function startSimulation() {
      // Simulate progress for tracks without preview URLs
      let simulatedProgress = 0;
      simulationInterval.current = setInterval(() => {
        simulatedProgress += 1;
        setState(prev => ({ ...prev, progress: simulatedProgress }));

        if (simulatedProgress >= 100) {
          if (simulationInterval.current) {
            clearInterval(simulationInterval.current);
            simulationInterval.current = null;
          }
          // Trigger ended handler for queue auto-advance
          const audio = audioRef.current;
          if (audio) {
            audio.dispatchEvent(new Event('ended'));
          }
        }
      }, 250); // Optimized to match real audio progress updates
    }
  }, [state.currentTrack?.id, state.volume, state.currentTrack?.preview_url, state.isPlaying]); // Added missing dependencies

  // Store playTrack in ref for handleEnded callback
  useEffect(() => {
    playTrackRef.current = playTrack;
  }, [playTrack]);

  const togglePlay = useCallback(() => {
    if (!state.currentTrack) return;

    if (state.isPlaying) {
      // Pause real audio
      audioRef.current?.pause();

      // Clear simulation interval when pausing
      if (simulationInterval.current) {
        clearInterval(simulationInterval.current);
        simulationInterval.current = null;
      }
    } else {
      // Resume real audio if available
      if (audioRef.current && state.currentTrack.preview_url) {
        audioRef.current.play().catch(error => {
          console.error('Audio play failed:', error);
        });
      } else {
        // Restart simulation for tracks without preview URLs
        console.log('Resuming simulation playback');
        let simulatedProgress = state.progress;
        simulationInterval.current = setInterval(() => {
          simulatedProgress += 1;
          setState(prev => ({ ...prev, progress: simulatedProgress }));

          if (simulatedProgress >= 100) {
            if (simulationInterval.current) {
              clearInterval(simulationInterval.current);
              simulationInterval.current = null;
            }
            setState(prev => ({ ...prev, isPlaying: false, progress: 0 }));
          }
        }, 250); // Consistent timing with other progress updates
      }
    }

    setState(prev => ({ ...prev, isPlaying: !prev.isPlaying }));
  }, [state.isPlaying, state.currentTrack, state.progress]);

  const skipNext = useCallback(() => {
    if (state.queue.length > 0) {
      const nextTrack = state.queue[0];
      setState(prev => ({
        ...prev,
        queue: prev.queue.slice(1)
      }));
      playTrack(nextTrack);
    } else if (state.repeatMode === 'all' && state.currentTrack) {
      // If repeat all and no queue, replay current track
      playTrack(state.currentTrack);
    }
  }, [state.queue, state.repeatMode, state.currentTrack, playTrack]);

  const skipPrevious = useCallback(() => {
    console.log('Skip previous - not implemented yet');
    // TODO: Implement previous track logic
  }, []);

  const seek = useCallback((position: number) => {
    setState(prev => ({ ...prev, progress: position }));
    
    if (audioRef.current && audioRef.current.duration) {
      audioRef.current.currentTime = (position / 100) * audioRef.current.duration;
    }
  }, []);

  const setVolume = useCallback((volume: number) => {
    setState(prev => ({ ...prev, volume }));
    
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
  }, []);

  const toggleShuffle = useCallback(() => {
    setState(prev => ({ ...prev, isShuffled: !prev.isShuffled }));
  }, []);

  const toggleRepeat = useCallback(() => {
    setState(prev => {
      const modes: Array<'off' | 'one' | 'all'> = ['off', 'one', 'all'];
      const currentIndex = modes.indexOf(prev.repeatMode);
      const nextMode = modes[(currentIndex + 1) % modes.length];
      return { ...prev, repeatMode: nextMode };
    });
  }, []);

  const toggleFavorite = useCallback(() => {
    console.log('Toggle favorite - not implemented yet');
    // TODO: Implement favorite logic
  }, []);

  const toggleMinimize = useCallback(() => {
    setState(prev => ({ ...prev, isMinimized: !prev.isMinimized }));
  }, []);

  const closePlayer = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
    }
    
    setState({
      currentTrack: null,
      isPlaying: false,
      progress: 0,
      volume: 80,
      isShuffled: false,
      repeatMode: 'off',
      isMinimized: false,
      queue: [],
    });
  }, []);

  // Queue management functions
  const addToQueue = useCallback((track: ITrack, position?: number) => {
    setState(prev => {
      // Don't add if already in queue or currently playing
      if (prev.currentTrack?.id === track.id || prev.queue.some(t => t.id === track.id)) {
        return prev;
      }
      const newQueue = [...prev.queue];
      if (position !== undefined && position >= 0 && position < newQueue.length) {
        newQueue.splice(position, 0, track);
      } else {
        newQueue.push(track);
      }
      return { ...prev, queue: newQueue };
    });
  }, []);

  const removeFromQueue = useCallback((trackId: string) => {
    setState(prev => ({
      ...prev,
      queue: prev.queue.filter(t => t.id !== trackId)
    }));
  }, []);

  const reorderQueue = useCallback((fromIndex: number, toIndex: number) => {
    setState(prev => {
      const newQueue = [...prev.queue];
      if (fromIndex >= 0 && fromIndex < newQueue.length && 
          toIndex >= 0 && toIndex < newQueue.length) {
        const [movedTrack] = newQueue.splice(fromIndex, 1);
        newQueue.splice(toIndex, 0, movedTrack);
      }
      return { ...prev, queue: newQueue };
    });
  }, []);

  const clearQueue = useCallback(() => {
    setState(prev => ({ ...prev, queue: [] }));
  }, []);

  return {
    // State
    currentTrack: state.currentTrack,
    isPlaying: state.isPlaying,
    progress: state.progress,
    volume: state.volume,
    isShuffled: state.isShuffled,
    repeatMode: state.repeatMode,
    isMinimized: state.isMinimized,
    queue: state.queue,
    
    // Actions
    playTrack,
    togglePlay,
    skipNext,
    skipPrevious,
    seek,
    setVolume,
    toggleShuffle,
    toggleRepeat,
    toggleFavorite,
    toggleMinimize,
    closePlayer,
    
    // Queue management
    addToQueue,
    removeFromQueue,
    reorderQueue,
    clearQueue,
  };
};