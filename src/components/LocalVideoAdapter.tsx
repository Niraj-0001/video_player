import React, { useEffect } from 'react';
import { useVideoPlayer } from '../context/VideoPlayerContext';

export const LocalVideoAdapter: React.FC = () => {
  const {
    currentVideo,
    videoRef,
    ambientVideoRef,
    setIsPlaying,
    setCurrentTime,
    setDuration,
    setBufferedRanges,
    setIsBuffering,
    volume,
    isMuted,
    playbackRate,
    nextVideo,
    loopMode,
    recentVideos,
  } = useVideoPlayer();

  // Sync controls with player settings
  useEffect(() => {
    const video = videoRef.current;
    const ambient = ambientVideoRef.current;

    if (video) {
      video.volume = volume;
      video.muted = isMuted;
      video.playbackRate = playbackRate;
    }
    if (ambient) {
      ambient.volume = 0;
      ambient.muted = true;
      ambient.playbackRate = playbackRate;
    }
  }, [volume, isMuted, playbackRate]);

  // Load new source and reset state
  useEffect(() => {
    const video = videoRef.current;
    const ambient = ambientVideoRef.current;

    if (!video || !currentVideo) return;

    // Reset video states
    setIsPlaying(false);
    setIsBuffering(true);
    
    video.load();
    if (ambient) ambient.load();
    
    // Auto-play
    video.play().then(() => {
      setIsPlaying(true);
      setIsBuffering(false);
      if (ambient) ambient.play().catch(() => {});
    }).catch((e) => {
      // Autoplay might be blocked by browser policies
      console.warn('Autoplay blocked', e);
      setIsPlaying(false);
      setIsBuffering(false);
    });
  }, [currentVideo]);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    const ambient = ambientVideoRef.current;
    if (!video) return;
    
    setCurrentTime(video.currentTime);

    // Sync ambient video drift
    if (ambient && Math.abs(video.currentTime - ambient.currentTime) > 0.15) {
      ambient.currentTime = video.currentTime;
    }
  };

  const handleDurationChange = () => {
    const video = videoRef.current;
    if (!video) return;
    setDuration(video.duration || 0);
  };

  const handleProgress = () => {
    const video = videoRef.current;
    if (!video) return;

    const ranges = [];
    for (let i = 0; i < video.buffered.length; i++) {
      ranges.push({
        start: video.buffered.start(i),
        end: video.buffered.end(i),
      });
    }
    setBufferedRanges(ranges);
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setIsBuffering(false);

    if (loopMode === 'one') {
      const video = videoRef.current;
      const ambient = ambientVideoRef.current;
      if (video) {
        video.currentTime = 0;
        video.play().then(() => {
          setIsPlaying(true);
          if (ambient) {
            ambient.currentTime = 0;
            ambient.play().catch(() => {});
          }
        });
      }
    } else {
      nextVideo();
    }
  };

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video || !currentVideo) return;

    setDuration(video.duration || 0);
    
    // Restore watch progress
    const matchingHistory = recentVideos.find(v => v.url === currentVideo.url);
    if (matchingHistory && matchingHistory.lastPosition > 3 && matchingHistory.lastPosition < (video.duration - 5)) {
      video.currentTime = matchingHistory.lastPosition;
      setCurrentTime(matchingHistory.lastPosition);
      if (ambientVideoRef.current) {
        ambientVideoRef.current.currentTime = matchingHistory.lastPosition;
      }
    }
  };

  const handlePause = () => {
    setIsPlaying(false);
    if (ambientVideoRef.current) {
      ambientVideoRef.current.pause();
    }
  };

  const handlePlay = () => {
    setIsBuffering(false);
    setIsPlaying(true);
    if (ambientVideoRef.current) {
      ambientVideoRef.current.play().catch(() => {});
    }
  };

  return (
    <video
      ref={videoRef}
      src={currentVideo?.url}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'contain', // aspect ratio will be controlled by wrapper Canvas
        position: 'relative',
        zIndex: 2,
      }}
      playsInline
      onTimeUpdate={handleTimeUpdate}
      onDurationChange={handleDurationChange}
      onProgress={handleProgress}
      onEnded={handleEnded}
      onLoadedMetadata={handleLoadedMetadata}
      onWaiting={() => setIsBuffering(true)}
      onPlaying={handlePlay}
      onPause={handlePause}
      onCanPlay={() => setIsBuffering(false)}
    />
  );
};
