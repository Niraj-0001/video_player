import React, { useEffect } from 'react';
import { useVideoPlayer } from '../context/VideoPlayerContext';

export const KeyboardManager: React.FC = () => {
  const {
    togglePlay,
    currentTime,
    seekTo,
    duration,
    volume,
    setVolume,
    toggleMute,
    subtitlesEnabled,
    setSubtitlesEnabled,
    toggleFullscreen,
    playbackRate,
    setPlaybackRate,
    resetZoomPan,
    aspectRatio,
    setAspectRatio,
    showGestureNotification,
  } = useVideoPlayer();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore key events if the user is typing in inputs or search bars
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          activeEl.getAttribute('contenteditable') === 'true')
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      const code = e.code;

      switch (key) {
        // Play / Pause
        case ' ':
        case 'k':
          e.preventDefault();
          togglePlay();
          break;

        // Mute / Unmute
        case 'm':
          e.preventDefault();
          toggleMute();
          showGestureNotification('volume', volume === 0 ? 'Unmuted' : 'Muted', volume === 0 ? 'volume_up' : 'volume_off');
          break;

        // Toggle Fullscreen
        case 'f':
          e.preventDefault();
          toggleFullscreen();
          break;

        // Toggle Subtitles
        case 'c':
          e.preventDefault();
          setSubtitlesEnabled(!subtitlesEnabled);
          showGestureNotification('aspect', !subtitlesEnabled ? 'Captions ON' : 'Captions OFF', !subtitlesEnabled ? 'subtitles' : 'subtitles_off');
          break;

        // Seek Backwards (5 seconds)
        case 'arrowleft':
          e.preventDefault();
          seekTo(Math.max(0, currentTime - 5));
          showGestureNotification('seek', '-5s', 'replay_5');
          break;

        // Seek Forwards (5 seconds)
        case 'arrowright':
          e.preventDefault();
          seekTo(Math.min(duration, currentTime + 5));
          showGestureNotification('seek', '+5s', 'forward_5');
          break;

        // Seek Backwards (10 seconds)
        case 'j':
          e.preventDefault();
          seekTo(Math.max(0, currentTime - 10));
          showGestureNotification('seek', '-10s', 'replay_10');
          break;

        // Seek Forwards (10 seconds)
        case 'l':
          e.preventDefault();
          seekTo(Math.min(duration, currentTime + 10));
          showGestureNotification('seek', '+10s', 'forward_10');
          break;

        // Volume Up (5%)
        case 'arrowup':
          e.preventDefault();
          const volUp = Math.min(1.0, volume + 0.05);
          setVolume(volUp);
          showGestureNotification('volume', `${Math.round(volUp * 100)}%`, 'volume_up');
          break;

        // Volume Down (5%)
        case 'arrowdown':
          e.preventDefault();
          const volDown = Math.max(0.0, volume - 0.05);
          setVolume(volDown);
          showGestureNotification('volume', `${Math.round(volDown * 100)}%`, 'volume_down');
          break;

        // Reset Zoom
        case 'r':
          e.preventDefault();
          resetZoomPan();
          break;

        // Toggle Aspect Ratio Mode
        case 'z':
          e.preventDefault();
          const ratios: typeof aspectRatio[] = ['fit', 'fill', 'stretch', '16:9', '4:3', '21:9', '1:1'];
          const nextIdx = (ratios.indexOf(aspectRatio) + 1) % ratios.length;
          setAspectRatio(ratios[nextIdx]);
          break;

        // Playback Speed adjustments
        case '<':
        case ',': // Shift + ,
          if (e.shiftKey || key === '<') {
            e.preventDefault();
            adjustSpeed(-0.25);
          }
          break;
        case '>':
        case '.': // Shift + .
          if (e.shiftKey || key === '>') {
            e.preventDefault();
            adjustSpeed(0.25);
          }
          break;

        default:
          // Percent seeks (0-9 keys)
          if (code.startsWith('Digit') || code.startsWith('NumpadDigit')) {
            const digit = parseInt(e.key);
            if (!isNaN(digit) && digit >= 0 && digit <= 9) {
              e.preventDefault();
              const targetTime = (digit / 10) * duration;
              seekTo(targetTime);
              showGestureNotification('seek', `${digit * 10}%`, 'shortcut');
            }
          }
          break;
      }
    };

    const adjustSpeed = (delta: number) => {
      const speeds = [0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 3.0, 4.0];
      const currentIdx = speeds.indexOf(playbackRate);
      let targetIdx = currentIdx + (delta > 0 ? 1 : -1);
      targetIdx = Math.max(0, Math.min(speeds.length - 1, targetIdx));
      const targetSpeed = speeds[targetIdx];
      
      setPlaybackRate(targetSpeed);
      showGestureNotification('speed', `${targetSpeed}x`, 'speed');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    currentTime,
    duration,
    volume,
    subtitlesEnabled,
    playbackRate,
    aspectRatio,
    togglePlay,
    toggleMute,
    toggleFullscreen,
    setSubtitlesEnabled,
    seekTo,
    setVolume,
    setPlaybackRate,
    resetZoomPan,
    setAspectRatio,
    showGestureNotification,
  ]);

  return null;
};
