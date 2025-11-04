'use client';

import { useEffect, useRef } from 'react';

export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isPlayingToEndRef = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleLoadedData = () => {
      video.pause();
      video.currentTime = 0;
    };

    video.addEventListener('loadeddata', handleLoadedData);

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();

      if (!video) return;

      // Don't interrupt if playing to end
      if (isPlayingToEndRef.current) return;

      // If video ended, restart
      if (video.ended) {
        video.currentTime = 0;
        isPlayingToEndRef.current = false;
      }

      video.play();

      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }

      // Check if we're in the last 4 seconds
      const timeRemaining = video.duration - video.currentTime;
      if (timeRemaining <= 4) {
        // Let it play to the end without interruption
        isPlayingToEndRef.current = true;
      } else {
        // Pause after 300ms of no scrolling
        scrollTimeoutRef.current = setTimeout(() => {
          video.pause();
        }, 300);
      }
    };

    const handleEnded = () => {
      // Keep video at the last frame
      video.pause();
      isPlayingToEndRef.current = false;
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('loadeddata', handleLoadedData);
      window.removeEventListener('wheel', handleWheel);
      video.removeEventListener('ended', handleEnded);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="relative h-screen w-full overflow-hidden">
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        src="/media.mp4"
        muted
        playsInline
      />
    </div>
  );
}
