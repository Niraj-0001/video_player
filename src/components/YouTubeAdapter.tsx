import React, { useEffect, useRef } from 'react';
import { useVideoPlayer } from '../context/VideoPlayerContext';

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: (() => void) | undefined;
  }
}

export const YouTubeAdapter: React.FC = () => {
  const {
    currentVideo,
    setDuration,
    setCurrentTime,
    setIsPlaying,
    setIsBuffering,
    setYtPlayerInstance,
    volume,
    isMuted,
    playbackRate,
    nextVideo,
    loopMode,
    setBufferedRanges,
  } = useVideoPlayer();

  const playerRef = useRef<any>(null);
  const containerId = 'youtube-iframe-player';
  const progressTimerRef = useRef<number | null>(null);

  // Extract YouTube ID
  const getYouTubeId = (url: string): string => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : url;
  };

  useEffect(() => {
    if (!currentVideo) return;
    const videoId = getYouTubeId(currentVideo.url);

    let isDestroyed = false;

    const initializeYTPlayer = () => {
      if (isDestroyed) return;

      // Destruct existing player first
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch (e) {
          console.error(e);
        }
        playerRef.current = null;
        setYtPlayerInstance(null);
      }

      // Create new player
      playerRef.current = new window.YT.Player(containerId, {
        height: '100%',
        width: '100%',
        videoId: videoId,
        playerVars: {
          controls: 0,
          disablekb: 1,
          fs: 0,
          rel: 0,
          modestbranding: 1,
          iv_load_policy: 3,
          cc_load_policy: 0,
          cc_lang_pref: 'en',
          playsinline: 1,
        },
        events: {
          onReady: (event: any) => {
            if (isDestroyed) return;
            const player = event.target;
            setYtPlayerInstance(player);
            
            // Sync volume and mute state
            player.setVolume(volume * 100);
            if (isMuted) player.mute();
            else player.unMute();
            
            // Sync speed rate
            player.setPlaybackRate(playbackRate);
            
            // Set initial duration
            setDuration(player.getDuration() || 0);

            // Auto-play since source changed
            player.playVideo();
            setIsPlaying(true);
          },
          onStateChange: (event: any) => {
            if (isDestroyed) return;
            const playerState = event.data;
            
            // window.YT.PlayerState.PLAYING = 1
            // window.YT.PlayerState.PAUSED = 2
            // window.YT.PlayerState.BUFFERING = 3
            // window.YT.PlayerState.ENDED = 0
            
            if (playerState === 1) {
              setIsPlaying(true);
              setIsBuffering(false);
              setDuration(playerRef.current.getDuration() || 0);
              startProgressTimer();
            } else if (playerState === 2) {
              setIsPlaying(false);
              setIsBuffering(false);
              stopProgressTimer();
            } else if (playerState === 3) {
              setIsBuffering(true);
            } else if (playerState === 0) {
              setIsPlaying(false);
              setIsBuffering(false);
              stopProgressTimer();
              
              // Handle loop mode
              if (loopMode === 'one') {
                playerRef.current.seekTo(0, true);
                playerRef.current.playVideo();
                setIsPlaying(true);
              } else if (loopMode === 'all' || loopMode === 'none') {
                nextVideo();
              }
            }
          },
        },
      });
    };

    // Load API Script if not exists
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);

      // Define global ready handler
      window.onYouTubeIframeAPIReady = () => {
        initializeYTPlayer();
      };
    } else {
      // API is ready, initialize
      initializeYTPlayer();
    }

    const startProgressTimer = () => {
      stopProgressTimer();
      progressTimerRef.current = window.setInterval(() => {
        if (playerRef.current && typeof playerRef.current.getCurrentTime === 'function') {
          setCurrentTime(playerRef.current.getCurrentTime());
          
          // Estimate buffer range
          const loadedFraction = playerRef.current.getVideoLoadedFraction() || 0;
          const dur = playerRef.current.getDuration() || 0;
          setDuration(dur);
          
          // Assume buffer is single range from 0 to loadedFraction
          setBufferedRanges([{ start: 0, end: dur * loadedFraction }]);
        }
      }, 250);
    };

    const stopProgressTimer = () => {
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
        progressTimerRef.current = null;
      }
    };

    return () => {
      isDestroyed = true;
      stopProgressTimer();
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch (e) {
          console.error(e);
        }
        playerRef.current = null;
        setYtPlayerInstance(null);
      }
    };
  }, [currentVideo]);

  // Handle loop mode toggling while YT player is running
  useEffect(() => {
    // If loop mode is 'one' and YT player is ready, we can check status
    // YouTube player loop behavior handles standard looping via state updates above
  }, [loopMode]);

  return (
    <div 
      style={{ 
        width: '100%', 
        height: '100%', 
        position: 'absolute', 
        top: 0, 
        left: 0, 
        pointerEvents: 'none' // Controls handled by overlay layer
      }}
    >
      <div id={containerId} style={{ width: '100%', height: '100%' }} />
    </div>
  );
};
