import React, { useRef, useState, useEffect } from 'react';
import { useVideoPlayer } from '../context/VideoPlayerContext';
import { Box } from '@mui/material';

export const SeekBar: React.FC = () => {
  const {
    currentTime,
    duration,
    seekTo,
    bufferedRanges,
  } = useVideoPlayer();

  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverX, setHoverX] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const barRef = useRef<HTMLDivElement | null>(null);

  // Time format helper
  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds === Infinity) return '0:00';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    return h > 0
      ? `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
      : `${m}:${s.toString().padStart(2, '0')}`;
  };

  const getPercent = (time: number) => {
    if (duration === 0) return 0;
    return (time / duration) * 100;
  };

  // Drag interaction
  const handleSeek = (clientX: number) => {
    if (!barRef.current || duration === 0) return;
    const rect = barRef.current.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    seekTo(percent * duration);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    handleSeek(e.clientX);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    if (e.touches.length > 0) {
      handleSeek(e.touches[0].clientX);
    }
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        handleSeek(e.clientX);
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (isDragging && e.touches.length > 0) {
        handleSeek(e.touches[0].clientX);
      }
    };

    const handleMouseUp = () => {
      if (isDragging) setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging]);

  // Hover position tracker
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!barRef.current || duration === 0) return;
    const rect = barRef.current.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const percent = Math.max(0, Math.min(1, offsetX / rect.width));
    setHoverTime(percent * duration);
    setHoverX(offsetX);
  };

  const handleMouseLeave = () => {
    setHoverTime(null);
  };

  return (
    <Box
      ref={barRef}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      sx={{
        width: '100%',
        height: 24, // Touch target height
        display: 'flex',
        alignItems: 'center',
        cursor: 'pointer',
        position: 'relative',
        userSelect: 'none',
        '&:hover .seekbar-bg': {
          height: 6,
        },
        '&:hover .seekbar-thumb': {
          transform: 'scale(1)',
        },
      }}
    >
      {/* ProgressBar Background */}
      <Box
        className="seekbar-bg"
        sx={{
          width: '100%',
          height: 4,
          backgroundColor: 'rgba(255, 255, 255, 0.24)',
          borderRadius: 999,
          position: 'relative',
          transition: 'height 0.15s cubic-bezier(0.2, 0, 0, 1)',
          overflow: 'visible',
        }}
      >
        {/* Buffered Progress Indicators */}
        {bufferedRanges.map((range, index) => {
          const startPct = getPercent(range.start);
          const endPct = getPercent(range.end);
          return (
            <Box
              key={index}
              sx={{
                position: 'absolute',
                left: `${startPct}%`,
                width: `${endPct - startPct}%`,
                height: '100%',
                backgroundColor: 'rgba(255, 255, 255, 0.4)',
                borderRadius: 999,
              }}
            />
          );
        })}

        {/* Played Progress Indicator */}
        <Box
          className="neon-played"
          sx={{
            position: 'absolute',
            left: 0,
            width: `${getPercent(currentTime)}%`,
            height: '100%',
            backgroundColor: 'primary.main',
            borderRadius: 999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
          }}
        >
          {/* Seekbar Thumb (Material You style circle indicator) */}
          <Box
            className="seekbar-thumb"
            sx={{
              position: 'absolute',
              right: -6,
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: 'primary.main',
              boxShadow: '0 2px 4px rgba(0,0,0,0.5)',
              transform: isDragging ? 'scale(1.2)' : 'scale(0)',
              transition: isDragging ? 'none' : 'transform 0.15s cubic-bezier(0.2, 0, 0, 1)',
              zIndex: 3,
            }}
          />
        </Box>
      </Box>

      {/* Hover preview tooltip */}
      {hoverTime !== null && (
        <Box
          sx={{
            position: 'absolute',
            left: hoverX,
            bottom: 24,
            transform: 'translateX(-50%)',
            backgroundColor: 'rgba(29, 27, 32, 0.95)',
            color: '#e6e1e5',
            padding: '4px 8px',
            borderRadius: '6px',
            fontSize: '0.75rem',
            fontWeight: 500,
            pointerEvents: 'none',
            zIndex: 10,
            whiteSpace: 'nowrap',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
            backdropFilter: 'blur(8px)',
          }}
        >
          {formatTime(hoverTime)}
        </Box>
      )}
    </Box>
  );
};
