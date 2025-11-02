import { lazy, Suspense, useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";

import {
  Header,
  Footer,
  SideBar,
  ScrollToTop,
  Loader,
  ErrorBoundary,
  DemoModeBadge,
} from "@/common";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { QueueSidebar } from "@/components/ui/QueueSidebar";
import { MiniPlayer } from "@/components/ui/MiniPlayer";
import { AudioPlayerProvider, useAudioPlayerContext } from "@/context/audioPlayerContext";
import { useGlobalContext } from "@/context/globalContext";

import "react-loading-skeleton/dist/skeleton.css";
import "swiper/css";

const Home = lazy(() => import("./pages/Home"));
const NotFound = lazy(() => import("./pages/NotFound"));

const AppContent = () => {
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const { showQueue, setShowQueue } = useGlobalContext();
  const audioPlayer = useAudioPlayerContext();

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd+K or Ctrl+K to open command palette
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(true);
      }
      // Cmd+Q or Ctrl+Q to toggle queue
      if ((e.metaKey || e.ctrlKey) && e.key === 'q') {
        e.preventDefault();
        setShowQueue(!showQueue);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showQueue, setShowQueue]);

  return (
    <>
      <SideBar />
      <Header onOpenSearch={() => setIsCommandPaletteOpen(true)} />
      <DemoModeBadge />
      <main className="transition-all duration-300 lg:pb-14 md:pb-4 sm:pb-2 xs:pb-1 pb-0 bg-white dark:bg-deep-dark min-h-screen">
        <ScrollToTop>
          <ErrorBoundary>
            <Suspense fallback={<Loader />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </ScrollToTop>
      </main>

      {/* Command Palette */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onItemSelect={() => {
          // Item selection handled by CommandPalette component
        }}
      />

      {/* Queue Sidebar */}
      <QueueSidebar
        isOpen={showQueue}
        onClose={() => setShowQueue(false)}
      />

      {/* Mini Player */}
      <MiniPlayer
        currentTrack={audioPlayer.currentTrack}
        isPlaying={audioPlayer.isPlaying}
        progress={audioPlayer.progress}
        volume={audioPlayer.volume}
        isShuffled={audioPlayer.isShuffled}
        repeatMode={audioPlayer.repeatMode}
        isMinimized={audioPlayer.isMinimized}
        onTogglePlay={audioPlayer.togglePlay}
        onSkipPrevious={audioPlayer.skipPrevious}
        onSkipNext={audioPlayer.skipNext}
        onSeek={audioPlayer.seek}
        onVolumeChange={audioPlayer.setVolume}
        onToggleShuffle={audioPlayer.toggleShuffle}
        onToggleRepeat={audioPlayer.toggleRepeat}
        onToggleFavorite={audioPlayer.toggleFavorite}
        onToggleMinimize={audioPlayer.toggleMinimize}
        onClose={audioPlayer.closePlayer}
      />

      <Footer />
    </>
  );
};

const App = () => {
  return (
    <AudioPlayerProvider>
      <AppContent />
    </AudioPlayerProvider>
  );
};

export default App;
