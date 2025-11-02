import { FC } from "react";
import { Swiper, SwiperSlide } from "swiper/react";

import { TrackCard } from "@/components/ui/TrackCard";
import { ITrack } from "@/types";
import { useAudioPlayerContext } from "@/context/audioPlayerContext";

interface MusicSlidesProps {
  tracks: ITrack[];
  category: string;
  useModernCards?: boolean;
}

const MusicSlides: FC<MusicSlidesProps> = ({ tracks, category, useModernCards: _useModernCards = true }) => {
  // Always call hooks unconditionally - React Hooks rule
  const audioPlayer = useAudioPlayerContext();

  const handlePlay = (track: ITrack, e?: React.MouseEvent) => {
    if (!audioPlayer) return;
    audioPlayer.playTrack(track);
  };

  const handleAddToQueue = (track: ITrack) => {
    if (!audioPlayer) return;
    audioPlayer.addToQueue(track);
  };


  return (
    <Swiper slidesPerView="auto" spaceBetween={15} className="mySwiper">
      {tracks.map((track) => {
        return (
          <SwiperSlide
            key={track.id}
            className="flex mt-1 flex-col xs:gap-[14px] gap-2 max-w-[170px] rounded-lg"
          >
            <TrackCard
              track={track}
              category={category}
              isPlaying={audioPlayer?.currentTrack?.id === track.id && audioPlayer?.isPlaying}
              onPlay={(track, e) => handlePlay(track, e)}
              onAddToQueue={handleAddToQueue}
              variant="detailed"
            />
          </SwiperSlide>
        );
      })}
    </Swiper>
  );
};

export default MusicSlides;