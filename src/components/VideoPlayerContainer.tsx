import React, { useState, useRef, useEffect } from 'react';
import { useVideoPlayer } from '../context/VideoPlayerContext';
import { VideoCanvas } from './VideoCanvas';
import { GestureLayer } from './GestureLayer';
import { ControlBar } from './ControlBar';
import { SettingsDialog } from './SettingsDialog';
import { PlaylistPanel } from './PlaylistPanel';
import { KeyboardManager } from './KeyboardManager';
import { Box, CircularProgress, IconButton, Typography } from '@mui/material';
import { AnimatePresence, motion } from 'framer-motion';

export const VideoPlayerContainer: React.FC = () => {
  const {
    playerContainerRef,
    currentVideo,
    isPlaying,
    togglePlay,
    isBuffering,
    isControlsVisible,
    setIsControlsVisible,
    isFullscreen,
    isTheaterMode,
    isMiniPlayer,
    setIsMiniPlayer,
  } = useVideoPlayer();

  // Floating Mini-Player Draggable Coordinates
  const [miniOffset, setMiniOffset] = useState({ x: 0, y: 0 });
  const [miniSize, setMiniSize] = useState({ width: 360, height: 202 });
  const [isMiniDragging, setIsMiniDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const offsetStartRef = useRef({ x: 0, y: 0 });

  // Floating Mini-Player Resizing State
  const [isResizing, setIsResizing] = useState(false);
  const resizeStartRef = useRef({ x: 0, y: 0 });
  const sizeStartRef = useRef({ width: 360, height: 202 });

  // Controls Visibility reset on mouse movement
  const handleMouseMove = () => {
    setIsControlsVisible(true);
  };

  // Draggable mini-player handlers
  const handleMiniDragStart = (e: React.MouseEvent) => {
    if (e.target instanceof HTMLButtonElement || e.target instanceof SVGElement) return; // Ignore button clicks
    setIsMiniDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    offsetStartRef.current = { ...miniOffset };
  };

  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);
    resizeStartRef.current = { x: e.clientX, y: e.clientY };
    sizeStartRef.current = { ...miniSize };
  };

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (isMiniDragging) {
        const dx = e.clientX - dragStartRef.current.x;
        const dy = e.clientY - dragStartRef.current.y;
        setMiniOffset({
          x: offsetStartRef.current.x + dx,
          y: offsetStartRef.current.y + dy,
        });
      } else if (isResizing) {
        const dx = resizeStartRef.current.x - e.clientX; // Dragging left increases width if anchored right
        const newWidth = Math.max(240, Math.min(600, sizeStartRef.current.width + dx));
        // Maintain 16:9 ratio
        setMiniSize({
          width: newWidth,
          height: Math.round(newWidth / 1.77),
        });
      }
    };

    const handlePointerUp = () => {
      if (isMiniDragging) setIsMiniDragging(false);
      if (isResizing) setIsResizing(false);
    };

    if (isMiniDragging || isResizing) {
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
    }

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isMiniDragging, isResizing, miniOffset, miniSize]);

  // Reset mini player size and position on toggle
  useEffect(() => {
    if (!isMiniPlayer) {
      setMiniOffset({ x: 0, y: 0 });
    }
  }, [isMiniPlayer]);

  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        backgroundColor: '#000000',
        transition: 'all 0.3s cubic-bezier(0.2, 0, 0, 1)',
      }}
    >
      {/* Global Keyboard Shortcut Event Listener */}
      <KeyboardManager />

      {/* Main player shell container */}
      <Box
        id="uvp-player-container"
        ref={playerContainerRef}
        onMouseMove={handleMouseMove}
        onTouchStart={handleMouseMove}
        sx={{
          // Render as floating widget in mini-player mode
          ...(isMiniPlayer
            ? {
                position: 'fixed',
                right: 24,
                bottom: 24,
                width: `${miniSize.width}px`,
                height: `${miniSize.height}px`,
                transform: `translate(${miniOffset.x}px, ${miniOffset.y}px)`,
                zIndex: 9999,
                borderRadius: '16px',
                boxShadow: '0px 10px 40px rgba(0, 0, 0, 0.6)',
                border: '1px solid rgba(255,255,255,0.1)',
                cursor: 'grab',
                '&:active': { cursor: 'grabbing' },
              }
            : {
                width: '100%',
                height: '100%',
                maxHeight: isTheaterMode ? '85vh' : '100%',
                borderRadius: isFullscreen || isTheaterMode ? 0 : '24px',
              }),
          overflow: 'hidden',
          backgroundColor: '#000000',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          transition: isMiniDragging || isResizing ? 'none' : 'width 0.3s cubic-bezier(0.2, 0, 0, 1), height 0.3s cubic-bezier(0.2, 0, 0, 1), border-radius 0.3s',
        }}
        onMouseDown={isMiniPlayer ? handleMiniDragStart : undefined}
      >
        {/* Resize Handle (bottom left corner of mini player) */}
        {isMiniPlayer && (
          <Box
            onMouseDown={handleResizeStart}
            sx={{
              position: 'absolute',
              left: 0,
              bottom: 0,
              width: 20,
              height: 20,
              cursor: 'nesw-resize',
              zIndex: 100,
              background: 'linear-gradient(135deg, transparent 50%, rgba(255,255,255,0.3) 50%)',
              borderBottomLeftRadius: '16px',
            }}
          />
        )}

        {/* Video Canvas wrapper */}
        <VideoCanvas />

        {/* Swipe & Tap gesture overlay (Hidden in Mini-Player to prevent blocking basic controls) */}
        {!isMiniPlayer && <GestureLayer />}

        {/* Immersive Overlay Controls */}
        <AnimatePresence>
          {isControlsVisible && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                zIndex: 6,
                pointerEvents: 'none', // Allow clicks to pass to canvas when not interacting with buttons
              }}
            >
              {/* Top Title Bar */}
              <Box
                sx={{
                  width: '100%',
                  padding: '16px 20px 32px 20px',
                  background: 'linear-gradient(to bottom, rgba(0, 0, 0, 0.75) 0%, rgba(0, 0, 0, 0) 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  pointerEvents: 'auto',
                }}
              >
                <Typography
                  variant="subtitle1"
                  noWrap
                  sx={{
                    color: '#ffffff',
                    fontWeight: 600,
                    textShadow: '0 1px 3px rgba(0,0,0,0.5)',
                    maxWidth: '80%',
                  }}
                >
                  {currentVideo ? currentVideo.title : 'No Video Loaded'}
                </Typography>
                
                {isMiniPlayer && (
                  <IconButton
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsMiniPlayer(false);
                    }}
                    sx={{ color: '#ffffff', backgroundColor: 'rgba(0,0,0,0.4)', '&:hover': { backgroundColor: 'rgba(0,0,0,0.6)' } }}
                    size="small"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>open_in_full</span>
                  </IconButton>
                )}
              </Box>

              {/* Middle Play State / Buffering overlay */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexGrow: 1,
                }}
              >
                {isBuffering ? (
                  <CircularProgress color="primary" size={56} sx={{ filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.4))' }} />
                ) : (
                  !isPlaying && (
                    <IconButton
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePlay();
                      }}
                      sx={{
                        backgroundColor: 'rgba(0, 0, 0, 0.65)',
                        backdropFilter: 'blur(10px)',
                        color: '#ffffff',
                        width: 72,
                        height: 72,
                        pointerEvents: 'auto',
                        border: '1px solid rgba(255,255,255,0.08)',
                        '&:hover': {
                          backgroundColor: 'rgba(0, 0, 0, 0.8)',
                          transform: 'scale(1.1)',
                        },
                        transition: 'all 0.2s cubic-bezier(0.2, 0, 0, 1)',
                      }}
                    >
                      <span className="material-symbols-outlined filled" style={{ fontSize: '36px' }}>
                        play_arrow
                      </span>
                    </IconButton>
                  )
                )}
              </Box>

              {/* Bottom Control Bar */}
              <ControlBar />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mini Player Control Overlay (Shown when controls are hidden or always inside mini mode) */}
        {isMiniPlayer && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              backgroundColor: 'rgba(0, 0, 0, 0.4)',
              opacity: 0,
              '&:hover': { opacity: 1 },
              transition: 'opacity 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1.5,
              zIndex: 10,
            }}
          >
            <IconButton
              onClick={(e) => {
                e.stopPropagation();
                togglePlay();
              }}
              sx={{ color: '#ffffff', backgroundColor: 'rgba(0,0,0,0.5)', '&:hover': { backgroundColor: 'rgba(0,0,0,0.7)' } }}
            >
              <span className="material-symbols-outlined">
                {isPlaying ? 'pause' : 'play_arrow'}
              </span>
            </IconButton>
            
            <IconButton
              onClick={(e) => {
                e.stopPropagation();
                setIsMiniPlayer(false);
              }}
              sx={{ color: '#ffffff', backgroundColor: 'rgba(0,0,0,0.5)', '&:hover': { backgroundColor: 'rgba(0,0,0,0.7)' } }}
            >
              <span className="material-symbols-outlined">close</span>
            </IconButton>
          </Box>
        )}
      </Box>

      {/* Playlist overlay drawer */}
      <PlaylistPanel />

      {/* Settings Dialog sheet */}
      <SettingsDialog />
    </Box>
  );
};
