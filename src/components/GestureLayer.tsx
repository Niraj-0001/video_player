import React, { useState, useRef } from 'react';
import { useVideoPlayer } from '../context/VideoPlayerContext';
import { Box, Typography } from '@mui/material';

export const GestureLayer: React.FC = () => {
  const {
    togglePlay,
    currentTime,
    seekTo,
    duration,
    volume,
    setVolume,
    brightness,
    setBrightness,
    zoomLevel,
    setZoomLevel,
    zoomPan,
    setZoomPan,
    playbackRate,
    setPlaybackRate,
    toggleFullscreen,
    gestureNotification,
    showGestureNotification,
  } = useVideoPlayer();

  const containerRef = useRef<HTMLDivElement | null>(null);

  // Gesture state tracking
  const [isDragging, setIsDragging] = useState(false);
  const dragTypeRef = useRef<'none' | 'left-swipe' | 'right-swipe' | 'horizontal-swipe' | 'pan'>('none');
  const startYRef = useRef(0);
  const startXRef = useRef(0);
  const startVolumeRef = useRef(0);
  const startBrightnessRef = useRef(0);
  const startSeekTimeRef = useRef(0);
  const startPanRef = useRef({ x: 0, y: 0 });

  // Touch Pinch state
  const startPinchDistanceRef = useRef(0);
  const startPinchZoomRef = useRef(1.0);

  // Long press speed tracking
  const longPressTimerRef = useRef<number | null>(null);
  const wasPlaybackSpeed2xRef = useRef(false);
  const originalSpeedRef = useRef(1.0);

  // Tap tracking for double tap detection
  const lastTapRef = useRef<{ time: number; x: number; y: number }>({ time: 0, x: 0, y: 0 });

  const getClientCoords = (e: React.MouseEvent | React.TouchEvent) => {
    if ('touches' in e) {
      if (e.touches.length > 0) {
        return { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
      return { x: 0, y: 0 };
    }
    return { x: e.clientX, y: e.clientY };
  };

  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    // Prevent default touch scrolling inside the video area
    if (e.cancelable && 'touches' in e) {
      // Don't prevent default on single touch if we want to allow text selection etc,
      // but inside a video player, it's highly recommended to prevent scrolling.
      e.preventDefault();
    }

    const { x, y } = getClientCoords(e);
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    startXRef.current = x;
    startYRef.current = y;
    setIsDragging(true);

    // Multi-touch Pinch Check
    if ('touches' in e && e.touches.length === 2) {
      dragTypeRef.current = 'none';
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      startPinchDistanceRef.current = dist;
      startPinchZoomRef.current = zoomLevel;
      if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
      return;
    }

    // Capture initial values
    startVolumeRef.current = volume;
    startBrightnessRef.current = brightness;
    startSeekTimeRef.current = currentTime;
    startPanRef.current = { ...zoomPan };

    // Determine swipe type or panning
    if (zoomLevel > 1) {
      dragTypeRef.current = 'pan';
    } else {
      dragTypeRef.current = 'none'; // Determined during movement
    }

    // Long Press handler for 2x speed
    if (!('touches' in e) || e.touches.length === 1) {
      if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
      
      originalSpeedRef.current = playbackRate;
      longPressTimerRef.current = window.setTimeout(() => {
        if (!isDragging && dragTypeRef.current === 'none') {
          wasPlaybackSpeed2xRef.current = true;
          setPlaybackRate(2.0);
          showGestureNotification('speed', '2.0x (Speed Boost)', 'fast_forward');
        }
      }, 600); // 600ms hold
    }
  };

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return;
    
    const { x, y } = getClientCoords(e);
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const dx = x - startXRef.current;
    const dy = y - startYRef.current;

    // Handle Pinch Zoom
    if ('touches' in e && e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const ratio = dist / startPinchDistanceRef.current;
      const targetZoom = Math.min(4.0, Math.max(0.5, startPinchZoomRef.current * ratio));
      setZoomLevel(targetZoom);
      return;
    }

    // Determine drag intent if not yet specified
    if (dragTypeRef.current === 'none') {
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);

      if (absDx > 10 || absDy > 10) {
        // Clear long press if user moves
        if (longPressTimerRef.current) {
          clearTimeout(longPressTimerRef.current);
          longPressTimerRef.current = null;
        }

        if (absDx > absDy) {
          dragTypeRef.current = 'horizontal-swipe';
        } else {
          // Vertical swipe: left vs right side
          const relativeX = startXRef.current - rect.left;
          if (relativeX < rect.width / 2) {
            dragTypeRef.current = 'left-swipe';
          } else {
            dragTypeRef.current = 'right-swipe';
          }
        }
      }
    }

    // Execute gestures
    if (dragTypeRef.current === 'pan') {
      // Move video around
      setZoomPan({
        x: startPanRef.current.x + dx,
        y: startPanRef.current.y + dy,
      });
    } else if (dragTypeRef.current === 'horizontal-swipe') {
      // Seek video preview
      const seekDelta = (dx / rect.width) * Math.min(180, duration); // map full screen drag to max 3 mins
      const targetTime = Math.max(0, Math.min(duration, startSeekTimeRef.current + seekDelta));
      seekTo(targetTime);
      
      const secondsDiff = Math.round(targetTime - startSeekTimeRef.current);
      const sign = secondsDiff >= 0 ? '+' : '';
      showGestureNotification('seek', `${sign}${secondsDiff}s (${formatTime(targetTime)})`, 'compare_arrows');
    } else if (dragTypeRef.current === 'left-swipe') {
      // Brightness change (left side)
      const brightnessDelta = -(dy / rect.height) * 100;
      const targetBrightness = Math.max(10, Math.min(100, Math.round(startBrightnessRef.current + brightnessDelta)));
      setBrightness(targetBrightness);
    } else if (dragTypeRef.current === 'right-swipe') {
      // Volume change (right side)
      const volumeDelta = -(dy / rect.height);
      const targetVolume = Math.max(0, Math.min(1, startVolumeRef.current + volumeDelta));
      setVolume(targetVolume);
      showGestureNotification('volume', `${Math.round(targetVolume * 100)}%`, targetVolume === 0 ? 'volume_off' : targetVolume > 0.5 ? 'volume_up' : 'volume_down');
    }
  };

  const handleEnd = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDragging(false);

    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }

    // If we boosted speed, restore it on mouse release
    if (wasPlaybackSpeed2xRef.current) {
      wasPlaybackSpeed2xRef.current = false;
      setPlaybackRate(originalSpeedRef.current);
      showGestureNotification('speed', `${originalSpeedRef.current}x`, 'play_arrow');
      dragTypeRef.current = 'none';
      return;
    }

    // Detect click / tap vs drag
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const dx = Math.abs(startXRef.current - (getClientCoords(e).x || startXRef.current));
    const dy = Math.abs(startYRef.current - (getClientCoords(e).y || startYRef.current));

    if (dx < 5 && dy < 5 && dragTypeRef.current === 'none') {
      // Touch/Click release - Trigger Tap Behavior
      handleTap(getClientCoords(e).x, getClientCoords(e).y, rect);
    }

    dragTypeRef.current = 'none';
  };

  // Tap handler to distinguish between play/pause, double click fullscreen, and double tap seeks
  const handleTap = (clientX: number, clientY: number, rect: DOMRect) => {
    const relativeX = clientX - rect.left;
    const clickPercent = relativeX / rect.width;
    const now = Date.now();
    const delay = 300; // ms

    const isDoubleTap =
      now - lastTapRef.current.time < delay &&
      Math.abs(clientX - lastTapRef.current.x) < 30 &&
      Math.abs(clientY - lastTapRef.current.y) < 30;

    if (isDoubleTap) {
      // Double click or tap action
      if (clickPercent < 0.3) {
        // Double tap LEFT: Rewind 10s
        const targetTime = Math.max(0, currentTime - 10);
        seekTo(targetTime);
        showGestureNotification('seek', '-10s', 'replay_10');
      } else if (clickPercent > 0.7) {
        // Double tap RIGHT: Fast Forward 10s
        const targetTime = Math.min(duration, currentTime + 10);
        seekTo(targetTime);
        showGestureNotification('seek', '+10s', 'forward_10');
      } else {
        // Double tap CENTER: Fullscreen
        toggleFullscreen();
      }
      
      // Reset double tap tracker
      lastTapRef.current = { time: 0, x: 0, y: 0 };
    } else {
      // Single tap / click tracking
      lastTapRef.current = { time: now, x: clientX, y: clientY };

      // Set timeout for play/pause (only if no double tap triggers)
      setTimeout(() => {
        // Verify that another tap hasn't canceled it
        if (lastTapRef.current.time === now) {
          // Verify it's in the center to toggle play/pause
          if (clickPercent >= 0.3 && clickPercent <= 0.7) {
            togglePlay();
          }
        }
      }, delay);
    }
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    return h > 0
      ? `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
      : `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <Box
      ref={containerRef}
      onMouseDown={handleStart}
      onMouseMove={handleMove}
      onMouseUp={handleEnd}
      onMouseLeave={handleEnd}
      onTouchStart={handleStart}
      onTouchMove={handleMove}
      onTouchEnd={handleEnd}
      sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 5,
        cursor: zoomLevel > 1 ? 'grab' : 'pointer',
        '&:active': {
          cursor: zoomLevel > 1 ? 'grabbing' : 'pointer',
        },
      }}
    >
      {/* Dynamic Brightness Overlay (Black layer with dynamic opacity) */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: '#000000',
          opacity: 1 - brightness / 100,
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* Gesture Trigger Notification Overlay */}
      {gestureNotification && (
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            color: '#ffffff',
            borderRadius: '50%',
            width: 110,
            height: 110,
            zIndex: 15,
            pointerEvents: 'none',
            backdropFilter: 'blur(8px)',
            animation: 'fadeInOut 1s ease-in-out forwards',
            '@keyframes fadeInOut': {
              '0%': { opacity: 0, scale: 0.8 },
              '15%': { opacity: 1, scale: 1 },
              '85%': { opacity: 1, scale: 1 },
              '100%': { opacity: 0, scale: 0.9 },
            },
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '36px', marginBottom: '4px', color: '#d0bcff' }}>
            {gestureNotification.icon}
          </span>
          <Typography variant="caption" sx={{ fontWeight: 600, letterSpacing: '0.5px' }}>
            {gestureNotification.value}
          </Typography>
        </Box>
      )}
    </Box>
  );
};
