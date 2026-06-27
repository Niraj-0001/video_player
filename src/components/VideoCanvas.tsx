import React, { useRef } from 'react';
import { useVideoPlayer } from '../context/VideoPlayerContext';
import type { AspectRatioType } from '../context/VideoPlayerContext';
import { LocalVideoAdapter } from './LocalVideoAdapter';
import { YouTubeAdapter } from './YouTubeAdapter';
import { Box, Typography } from '@mui/material';

export const VideoCanvas: React.FC = () => {
  const {
    videoSource,
    currentVideo,
    ambientVideoRef,
    loadLocalFile,
    aspectRatio,
    zoomLevel,
    zoomPan,
    activeSubtitleText,
    subtitleStyles,
    subtitlesEnabled,
  } = useVideoPlayer();

  const canvasRef = useRef<HTMLDivElement | null>(null);

  // Drag & drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('video/')) {
        loadLocalFile(file);
      }
    }
  };

  // Convert Aspect Ratio type to styling parameters
  const getAspectRatioStyles = (type: AspectRatioType): React.CSSProperties => {
    switch (type) {
      case '16:9':
        return { aspectRatio: '16/9', width: '100%', height: 'auto', maxHeight: '100%' };
      case '4:3':
        return { aspectRatio: '4/3', width: 'auto', height: '100%', maxWidth: '100%' };
      case '21:9':
        return { aspectRatio: '21/9', width: '100%', height: 'auto', maxHeight: '100%' };
      case '1:1':
        return { aspectRatio: '1/1', width: 'auto', height: '100%', maxWidth: '100%' };
      case 'fill':
        return { width: '100%', height: '100%', objectFit: 'cover' };
      case 'stretch':
        return { width: '100%', height: '100%' };
      case 'original':
      case 'fit':
      case 'auto':
      default:
        return { width: '100%', height: '100%', objectFit: 'contain' };
    }
  };

  const isFitType = ['fit', 'original', 'auto'].includes(aspectRatio);

  const getMediaObjectFit = (): React.CSSProperties => {
    if (aspectRatio === 'fill') return { objectFit: 'cover' };
    if (aspectRatio === 'stretch') return { objectFit: 'fill' };
    return { objectFit: 'contain' };
  };

  // Transform styling mapping zoom and panning offset
  const transformStyle = {
    transform: `scale(${zoomLevel}) translate3d(${zoomPan.x}px, ${zoomPan.y}px, 0px)`,
    transformOrigin: 'center center',
    transition: zoomLevel === 1 ? 'transform 0.25s cubic-bezier(0.2, 0, 0, 1)' : 'none', // Snap back smoothly
  };

  return (
    <Box
      ref={canvasRef}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      sx={{
        width: '100%',
        height: '100%',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        backgroundColor: '#000000',
        userSelect: 'none',
      }}
    >
      {/* Real-time Dynamic Ambient Glow Mirror for Local Video */}
      {currentVideo && videoSource === 'local' && (
        <video
          ref={ambientVideoRef}
          src={currentVideo.url}
          className="ambient-glow-wrapper"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: getMediaObjectFit().objectFit,
            filter: 'blur(80px) opacity(0.5)',
            transform: 'scale(1.15) translate3d(0,0,0)',
            pointerEvents: 'none',
            zIndex: 0,
          }}
          muted
          playsInline
        />
      )}

      {/* Lightweight Dynamic Ambient Light Graphic for YouTube Mode */}
      {currentVideo && videoSource === 'youtube' && (
        <div className="youtube-ambient-glow ambient-glow-wrapper" />
      )}

      {/* Outer wrapper that handles Aspect Ratio and Zoom transforms */}
      <Box
        style={{
          ...getAspectRatioStyles(aspectRatio),
          ...transformStyle,
        }}
        sx={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none', // Ensure gestures click-through to GestureLayer
          width: isFitType ? '100%' : undefined,
          height: isFitType ? '100%' : undefined,
          zIndex: 2,
          '& video': {
            ...getMediaObjectFit(),
          }
        }}
      >
        {currentVideo ? (
          videoSource === 'local' ? (
            <LocalVideoAdapter />
          ) : (
            <YouTubeAdapter />
          )
        ) : (
          <Box sx={{ color: 'rgba(255,255,255,0.6)', textAlign: 'center', p: 3, zIndex: 3 }}>
            <span className="material-symbols-outlined" style={{ fontSize: '48px', marginBottom: '12px' }}>
              movie
            </span>
            <Typography variant="h6">Drag and drop a video file to play</Typography>
            <Typography variant="body2" sx={{ opacity: 0.7 }}>Or enter a YouTube link or select a file from the history</Typography>
          </Box>
        )}
      </Box>

      {/* Subtitles Overlay */}
      {subtitlesEnabled && activeSubtitleText && (
        <Box
          sx={{
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            bottom: `${subtitleStyles.positionY}%`,
            width: '90%',
            maxWidth: '800px',
            textAlign: 'center',
            zIndex: 10,
            pointerEvents: 'none', // Allow clicking through captions
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <Box
            sx={{
              backgroundColor: subtitleStyles.backgroundColor,
              color: subtitleStyles.color,
              padding: '6px 16px',
              borderRadius: '8px',
              fontSize: `${subtitleStyles.fontSize}px`,
              lineHeight: 1.4,
              fontFamily: '"Outfit", sans-serif',
              fontWeight: 500,
              textShadow: subtitleStyles.textShadow,
              whiteSpace: 'pre-wrap',
              boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
            }}
          >
            {activeSubtitleText}
          </Box>
        </Box>
      )}
    </Box>
  );
};
