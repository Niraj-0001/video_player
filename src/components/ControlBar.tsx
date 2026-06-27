import React, { useState } from 'react';
import { useVideoPlayer } from '../context/VideoPlayerContext';
import { SeekBar } from './SeekBar';
import { Box, IconButton, Slider, Typography, Tooltip } from '@mui/material';
import { PlayerSettingsPopup } from './PlayerSettingsPopup';

export const ControlBar: React.FC = () => {
  const {
    isPlaying,
    togglePlay,
    currentTime,
    duration,
    volume,
    setVolume,
    isMuted,
    toggleMute,
    nextVideo,
    prevVideo,
    seekTo,
    subtitlesEnabled,
    setSubtitlesEnabled,
    isTheaterMode,
    toggleTheater,
    isFullscreen,
    toggleFullscreen,
    isPlaylistOpen,
    setIsPlaylistOpen,
    toggleMiniPlayer,
  } = useVideoPlayer();

  const [isVolumeHovered, setIsVolumeHovered] = useState(false);
  const [settingsAnchorEl, setSettingsAnchorEl] = useState<HTMLElement | null>(null);

  const isSettingsPopupOpen = Boolean(settingsAnchorEl);

  const handleSettingsClick = (event: React.MouseEvent<HTMLElement>) => {
    setSettingsAnchorEl(event.currentTarget);
  };

  const handleSettingsClose = () => {
    setSettingsAnchorEl(null);
  };

  // Time format helper
  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds === Infinity) return '00:00';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    return h > 0
      ? `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
      : `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleVolumeChange = (_: Event, newValue: number | number[]) => {
    setVolume(newValue as number);
  };

  const handleRewind10 = () => {
    seekTo(Math.max(0, currentTime - 10));
  };

  const handleForward10 = () => {
    seekTo(Math.min(duration, currentTime + 10));
  };

  return (
    <Box
      sx={{
        width: '100%',
        padding: '12px 20px 16px 20px',
        background: 'linear-gradient(to top, rgba(7, 6, 9, 0.95) 0%, rgba(7, 6, 9, 0.6) 75%, rgba(0, 0, 0, 0) 100%)',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        pointerEvents: 'auto', // Enable mouse clicks on controls
        zIndex: 8,
      }}
    >
      {/* Custom Seek Bar */}
      <SeekBar />

      {/* Control Buttons Row */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1,
        }}
      >
        {/* Left Side: Play, Navigation, Volume, and Time */}
        <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1, alignItems: 'center' }}>
          {/* Previous Video */}
          <Tooltip title="Previous (Shift + P)">
            <IconButton onClick={prevVideo} size="medium">
              <span className="material-symbols-outlined">skip_previous</span>
            </IconButton>
          </Tooltip>

          {/* Replay 10 Sec */}
          <Tooltip title="Back 10s (J)">
            <IconButton onClick={handleRewind10} size="medium">
              <span className="material-symbols-outlined">replay_10</span>
            </IconButton>
          </Tooltip>

          {/* Play / Pause with Ripple */}
          <Tooltip title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}>
            <IconButton
              onClick={togglePlay}
              sx={{
                backgroundColor: 'primary.main',
                color: 'primary.contrastText',
                width: 44,
                height: 44,
                '&:hover': {
                  backgroundColor: 'primary.main',
                  transform: 'scale(1.06)',
                },
                transition: 'all 0.2s cubic-bezier(0.2, 0, 0, 1)',
              }}
            >
              <span className="material-symbols-outlined filled" style={{ fontSize: '26px' }}>
                {isPlaying ? 'pause' : 'play_arrow'}
              </span>
            </IconButton>
          </Tooltip>

          {/* Forward 10 Sec */}
          <Tooltip title="Forward 10s (L)">
            <IconButton onClick={handleForward10} size="medium">
              <span className="material-symbols-outlined">forward_10</span>
            </IconButton>
          </Tooltip>

          {/* Next Video */}
          <Tooltip title="Next (Shift + N)">
            <IconButton onClick={nextVideo} size="medium">
              <span className="material-symbols-outlined">skip_next</span>
            </IconButton>
          </Tooltip>

          {/* Volume Controls (Hover Expandable) */}
          <Box
            onMouseEnter={() => setIsVolumeHovered(true)}
            onMouseLeave={() => setIsVolumeHovered(false)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              borderRadius: '24px',
              backgroundColor: isVolumeHovered ? 'rgba(255,255,255,0.08)' : 'transparent',
              paddingRight: isVolumeHovered ? '12px' : '0px',
              transition: 'background-color 0.2s',
            }}
          >
            <Tooltip title={isMuted ? 'Unmute (M)' : 'Mute (M)'}>
              <IconButton onClick={toggleMute}>
                <span className="material-symbols-outlined">
                  {isMuted || volume === 0
                    ? 'volume_off'
                    : volume < 0.3
                    ? 'volume_mute'
                    : volume < 0.7
                    ? 'volume_down'
                    : 'volume_up'}
                </span>
              </IconButton>
            </Tooltip>

            {/* Slide-out Volume Bar */}
            <Box
              sx={{
                width: isVolumeHovered ? '80px' : '0px',
                opacity: isVolumeHovered ? 1 : 0,
                overflow: 'hidden',
                transition: 'width 0.2s cubic-bezier(0.2, 0, 0, 1), opacity 0.2s',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Slider
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                min={0}
                max={1}
                step={0.01}
                size="small"
                sx={{
                  color: '#ffffff',
                  '& .MuiSlider-thumb': {
                    backgroundColor: '#ffffff',
                    width: 8,
                    height: 8,
                  },
                  '& .MuiSlider-track': {
                    backgroundColor: '#ffffff',
                  },
                  '& .MuiSlider-rail': {
                    backgroundColor: 'rgba(255,255,255,0.3)',
                  },
                }}
              />
            </Box>
          </Box>

          {/* Time Display */}
          <Typography
            variant="body2"
            sx={{
              color: 'rgba(255, 255, 255, 0.85)',
              fontSize: '0.85rem',
              fontWeight: 500,
              marginLeft: '8px',
              letterSpacing: '0.5px',
            }}
          >
            {formatTime(currentTime)} <span style={{ color: 'rgba(255,255,255,0.45)' }}>/</span> {formatTime(duration)}
          </Typography>
        </Box>

        {/* Right Side: Playlist, Subtitles, PiP, Theater, Settings, Fullscreen */}
        <Box sx={{ display: 'flex', flexDirection: 'row', gap: 0.5, alignItems: 'center' }}>
          {/* Toggle Playlist Drawer */}
          <Tooltip title="Playlist Drawer">
            <IconButton 
              onClick={() => setIsPlaylistOpen(!isPlaylistOpen)}
              sx={{ color: isPlaylistOpen ? 'primary.main' : 'inherit' }}
            >
              <span className="material-symbols-outlined">playlist_play</span>
            </IconButton>
          </Tooltip>

          {/* Toggle Subtitles */}
          <Tooltip title="Subtitles / Captions (C)">
            <IconButton
              onClick={() => setSubtitlesEnabled(!subtitlesEnabled)}
              sx={{ color: subtitlesEnabled ? 'primary.main' : 'inherit' }}
            >
              <span className="material-symbols-outlined">
                {subtitlesEnabled ? 'subtitles' : 'subtitles_off'}
              </span>
            </IconButton>
          </Tooltip>

          {/* Mini-Player / PiP */}
          <Tooltip title="Mini-Player / Picture-in-Picture">
            <IconButton onClick={toggleMiniPlayer}>
              <span className="material-symbols-outlined">picture_in_picture_alt</span>
            </IconButton>
          </Tooltip>

          {/* Theater Mode */}
          <Tooltip title="Theater Mode (T)">
            <IconButton
              onClick={toggleTheater}
              sx={{ color: isTheaterMode ? 'primary.main' : 'inherit' }}
            >
              <span className="material-symbols-outlined">
                {isTheaterMode ? 'call_to_action' : 'crop_landscape'}
              </span>
            </IconButton>
          </Tooltip>

          {/* Settings Button */}
          <Tooltip title="Settings">
            <IconButton
              onClick={handleSettingsClick}
              sx={{ color: isSettingsPopupOpen ? 'primary.main' : 'inherit' }}
            >
              <span className="material-symbols-outlined hover-spin">settings</span>
            </IconButton>
          </Tooltip>

          {/* Fullscreen Button */}
          <Tooltip title="Fullscreen (F)">
            <IconButton onClick={toggleFullscreen}>
              <span className="material-symbols-outlined">
                {isFullscreen ? 'fullscreen_exit' : 'fullscreen'}
              </span>
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Floating Settings Popover (Anchored above button like YouTube) */}
      <PlayerSettingsPopup
        open={isSettingsPopupOpen}
        anchorEl={settingsAnchorEl}
        onClose={handleSettingsClose}
      />
    </Box>
  );
};
