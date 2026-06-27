import React, { useState } from 'react';
import { useVideoPlayer } from '../context/VideoPlayerContext';
import type { AspectRatioType } from '../context/VideoPlayerContext';
import {
  Popover,
  Box,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Switch,
  Slider,
  Button,
  Divider,
} from '@mui/material';

interface PlayerSettingsPopupProps {
  open: boolean;
  anchorEl: HTMLElement | null;
  onClose: () => void;
}

type MenuPage = 'main' | 'speed' | 'zoom' | 'subtitles' | 'quality' | 'aspect';

export const PlayerSettingsPopup: React.FC<PlayerSettingsPopupProps> = ({ open, anchorEl, onClose }) => {
  const {
    playerContainerRef,
    playbackRate,
    setPlaybackRate,
    zoomLevel,
    setZoomLevel,
    resetZoomPan,
    subtitlesEnabled,
    setSubtitlesEnabled,
    subtitleTracks,
    currentSubtitleTrackIndex,
    setCurrentSubtitleTrackIndex,
    qualities,
    currentQuality,
    setCurrentQuality,
    aspectRatio,
    setAspectRatio,
    loopMode,
    setLoopMode,
  } = useVideoPlayer();

  const [page, setPage] = useState<MenuPage>('main');
  const [ambientMode, setAmbientMode] = useState<boolean>(true);
  const [stableVolume, setStableVolume] = useState<boolean>(false);

  // Sync ambient mode state to toggle ambient glow style
  React.useEffect(() => {
    const playerContainer = document.getElementById('uvp-player-container');
    if (playerContainer) {
      if (ambientMode) {
        playerContainer.classList.add('ambient-glow-active');
      } else {
        playerContainer.classList.remove('ambient-glow-active');
      }
    }
  }, [ambientMode]);

  const handleBack = () => {
    setPage('main');
  };

  const handleClose = () => {
    setPage('main');
    onClose();
  };

  // Speed handlers
  const handleSpeedSliderChange = (_: Event, newValue: number | number[]) => {
    setPlaybackRate(newValue as number);
  };

  const adjustSpeed = (amount: number) => {
    const nextSpeed = Math.min(4.0, Math.max(0.25, parseFloat((playbackRate + amount).toFixed(2))));
    setPlaybackRate(nextSpeed);
  };

  // Zoom handlers
  const handleZoomSliderChange = (_: Event, newValue: number | number[]) => {
    setZoomLevel(newValue as number);
  };

  const adjustZoom = (amount: number) => {
    const nextZoom = Math.min(4.0, Math.max(0.5, parseFloat((zoomLevel + amount).toFixed(1))));
    setZoomLevel(nextZoom);
  };

  // Display value strings
  const getSpeedLabel = (rate: number) => {
    return rate === 1.0 ? 'Normal' : `${rate}x`;
  };

  const getZoomLabel = (zoom: number) => {
    return zoom === 1.0 ? 'Normal' : `${zoom}x`;
  };

  const getSubtitlesLabel = () => {
    if (!subtitlesEnabled || currentSubtitleTrackIndex === -1) return 'Off';
    const activeTrack = subtitleTracks[currentSubtitleTrackIndex];
    return activeTrack ? activeTrack.label : 'On';
  };

  return (
    <Popover
      container={playerContainerRef.current}
      open={open}
      anchorEl={anchorEl}
      onClose={handleClose}
      anchorOrigin={{
        vertical: 'top',
        horizontal: 'right',
      }}
      transformOrigin={{
        vertical: 'bottom',
        horizontal: 'right',
      }}
      slotProps={{
        paper: {
          sx: {
            width: 320,
            borderRadius: '16px',
            backgroundColor: 'rgba(28, 27, 31, 0.95)',
            color: '#e6e1e5',
            backdropFilter: 'blur(15px)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            p: 0,
            overflow: 'hidden',
            transition: 'height 0.2s ease-in-out',
          },
        },
      }}
    >
      {page === 'main' && (
        /* MAIN MENU VIEW */
        <List disablePadding sx={{ py: 1 }}>
          {/* Stable Volume Toggle */}
          <ListItem sx={{ py: 0.5 }}>
            <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
              <span className="material-symbols-outlined">graphic_eq</span>
            </ListItemIcon>
            <ListItemText primary={<Typography sx={{ fontSize: '0.875rem' }}>Stable volume</Typography>} />
            <Switch
              size="small"
              checked={stableVolume}
              onChange={(e) => setStableVolume(e.target.checked)}
            />
          </ListItem>

          {/* Ambient Mode Toggle */}
          <ListItem sx={{ py: 0.5 }}>
            <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
              <span className="material-symbols-outlined">blur_on</span>
            </ListItemIcon>
            <ListItemText primary={<Typography sx={{ fontSize: '0.875rem' }}>Ambient mode</Typography>} />
            <Switch
              size="small"
              checked={ambientMode}
              onChange={(e) => setAmbientMode(e.target.checked)}
            />
          </ListItem>

          {/* Loop Option Toggle */}
          <ListItem sx={{ py: 0.5 }}>
            <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
              <span className="material-symbols-outlined">repeat</span>
            </ListItemIcon>
            <ListItemText primary={<Typography sx={{ fontSize: '0.875rem' }}>Repeat / Loop Video</Typography>} />
            <Switch
              size="small"
              checked={loopMode === 'one'}
              onChange={(e) => setLoopMode(e.target.checked ? 'one' : 'none')}
            />
          </ListItem>

          <Divider sx={{ my: 1, borderColor: 'rgba(255, 255, 255, 0.1)' }} />

          {/* Aspect Ratio Menu */}
          <ListItemButton onClick={() => setPage('aspect')} sx={{ py: 0.75 }}>
            <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
              <span className="material-symbols-outlined">aspect_ratio</span>
            </ListItemIcon>
            <ListItemText primary={<Typography sx={{ fontSize: '0.875rem' }}>Aspect ratio</Typography>} />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Typography variant="body2" sx={{ opacity: 0.6, fontSize: '0.8rem' }}>
                {aspectRatio.toUpperCase()}
              </Typography>
              <span className="material-symbols-outlined" style={{ fontSize: '16px', opacity: 0.6 }}>chevron_right</span>
            </Box>
          </ListItemButton>

          {/* Subtitles Option */}
          <ListItemButton onClick={() => setPage('subtitles')} sx={{ py: 0.75 }}>
            <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
              <span className="material-symbols-outlined">subtitles</span>
            </ListItemIcon>
            <ListItemText primary={<Typography sx={{ fontSize: '0.875rem' }}>Subtitles/CC</Typography>} />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Typography variant="body2" sx={{ opacity: 0.6, fontSize: '0.8rem' }}>
                {getSubtitlesLabel()}
              </Typography>
              <span className="material-symbols-outlined" style={{ fontSize: '16px', opacity: 0.6 }}>chevron_right</span>
            </Box>
          </ListItemButton>

          {/* Playback Speed */}
          <ListItemButton onClick={() => setPage('speed')} sx={{ py: 0.75 }}>
            <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
              <span className="material-symbols-outlined">speed</span>
            </ListItemIcon>
            <ListItemText primary={<Typography sx={{ fontSize: '0.875rem' }}>Playback speed</Typography>} />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Typography variant="body2" sx={{ opacity: 0.6, fontSize: '0.8rem' }}>
                {getSpeedLabel(playbackRate)}
              </Typography>
              <span className="material-symbols-outlined" style={{ fontSize: '16px', opacity: 0.6 }}>chevron_right</span>
            </Box>
          </ListItemButton>

          {/* Zoom Multiplier */}
          <ListItemButton onClick={() => setPage('zoom')} sx={{ py: 0.75 }}>
            <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
              <span className="material-symbols-outlined">zoom_in</span>
            </ListItemIcon>
            <ListItemText primary={<Typography sx={{ fontSize: '0.875rem' }}>Zoom multiplier</Typography>} />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Typography variant="body2" sx={{ opacity: 0.6, fontSize: '0.8rem' }}>
                {getZoomLabel(zoomLevel)}
              </Typography>
              <span className="material-symbols-outlined" style={{ fontSize: '16px', opacity: 0.6 }}>chevron_right</span>
            </Box>
          </ListItemButton>

          {/* Quality Options */}
          <ListItemButton onClick={() => setPage('quality')} sx={{ py: 0.75 }}>
            <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
              <span className="material-symbols-outlined">settings_video_camera</span>
            </ListItemIcon>
            <ListItemText primary={<Typography sx={{ fontSize: '0.875rem' }}>Quality</Typography>} />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Typography variant="body2" sx={{ opacity: 0.6, fontSize: '0.8rem' }}>
                {currentQuality}
              </Typography>
              <span className="material-symbols-outlined" style={{ fontSize: '16px', opacity: 0.6 }}>chevron_right</span>
            </Box>
          </ListItemButton>
        </List>
      )}

      {/* PLAYBACK SPEED SUB-MENU */}
      {page === 'speed' && (
        <Box sx={{ p: 2 }}>
          {/* Header */}
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <IconButton onClick={handleBack} size="small" sx={{ mr: 1, color: 'inherit' }}>
              <span className="material-symbols-outlined">arrow_back</span>
            </IconButton>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              Playback speed
            </Typography>
          </Box>

          {/* Current Speed Indicator */}
          <Typography variant="h6" sx={{ textAlign: 'center', fontWeight: 700, mb: 1, color: 'primary.main' }}>
            {playbackRate.toFixed(2)}x
          </Typography>

          {/* Slider with +/- buttons */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
            <IconButton onClick={() => adjustSpeed(-0.05)} size="small" sx={{ color: 'inherit', backgroundColor: 'rgba(255,255,255,0.06)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>remove</span>
            </IconButton>
            <Slider
              value={playbackRate}
              onChange={handleSpeedSliderChange}
              min={0.25}
              max={4.0}
              step={0.05}
              sx={{
                color: 'primary.main',
                '& .MuiSlider-thumb': { width: 14, height: 14 },
                '& .MuiSlider-rail': { backgroundColor: 'rgba(255,255,255,0.2)' },
              }}
            />
            <IconButton onClick={() => adjustSpeed(0.05)} size="small" sx={{ color: 'inherit', backgroundColor: 'rgba(255,255,255,0.06)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>add</span>
            </IconButton>
          </Box>

          {/* Preset Buttons */}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center' }}>
            {[1.0, 1.25, 1.5, 2.0, 3.0].map((val) => (
              <Button
                key={val}
                size="small"
                variant={playbackRate === val ? 'contained' : 'outlined'}
                onClick={() => setPlaybackRate(val)}
                sx={{
                  borderRadius: '100px',
                  minWidth: 54,
                  fontSize: '0.75rem',
                  py: 0.5,
                  px: 1.5,
                }}
              >
                {val === 3.0 ? '⚡ 3.0' : val.toFixed(2).replace('.00', '.0')}
              </Button>
            ))}
          </Box>
        </Box>
      )}

      {/* ZOOM MULTIPLIER SUB-MENU */}
      {page === 'zoom' && (
        <Box sx={{ p: 2 }}>
          {/* Header */}
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <IconButton onClick={handleBack} size="small" sx={{ mr: 1, color: 'inherit' }}>
              <span className="material-symbols-outlined">arrow_back</span>
            </IconButton>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              Zoom multiplier
            </Typography>
          </Box>

          {/* Current Zoom Indicator */}
          <Typography variant="h6" sx={{ textAlign: 'center', fontWeight: 700, mb: 1, color: 'primary.main' }}>
            {zoomLevel.toFixed(1)}x
          </Typography>

          {/* Slider with +/- buttons */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
            <IconButton onClick={() => adjustZoom(-0.1)} size="small" sx={{ color: 'inherit', backgroundColor: 'rgba(255,255,255,0.06)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>remove</span>
            </IconButton>
            <Slider
              value={zoomLevel}
              onChange={handleZoomSliderChange}
              min={0.5}
              max={4.0}
              step={0.1}
              sx={{
                color: 'primary.main',
                '& .MuiSlider-thumb': { width: 14, height: 14 },
                '& .MuiSlider-rail': { backgroundColor: 'rgba(255,255,255,0.2)' },
              }}
            />
            <IconButton onClick={() => adjustZoom(0.1)} size="small" sx={{ color: 'inherit', backgroundColor: 'rgba(255,255,255,0.06)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>add</span>
            </IconButton>
          </Box>

          {/* Preset Buttons */}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center', mb: 1.5 }}>
            {[0.5, 1.0, 1.5, 2.0, 3.0, 4.0].map((val) => (
              <Button
                key={val}
                size="small"
                variant={zoomLevel === val ? 'contained' : 'outlined'}
                onClick={() => setZoomLevel(val)}
                sx={{
                  borderRadius: '100px',
                  minWidth: 44,
                  fontSize: '0.75rem',
                  py: 0.5,
                  px: 1,
                }}
              >
                {val.toFixed(1)}x
              </Button>
            ))}
          </Box>
          
          <Button variant="text" size="small" fullWidth onClick={resetZoomPan}>
            Reset Zoom & Pan
          </Button>
        </Box>
      )}

      {/* SUBTITLES SUB-MENU */}
      {page === 'subtitles' && (
        <Box sx={{ py: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', px: 2, py: 1, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            <IconButton onClick={handleBack} size="small" sx={{ mr: 1, color: 'inherit' }}>
              <span className="material-symbols-outlined">arrow_back</span>
            </IconButton>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              Subtitles/CC
            </Typography>
          </Box>

          <List disablePadding>
            {/* Off Option */}
            <ListItemButton
              onClick={() => {
                setSubtitlesEnabled(false);
                handleClose();
              }}
              sx={{
                borderLeft: '4px solid',
                borderColor: !subtitlesEnabled ? 'primary.main' : 'transparent',
                backgroundColor: !subtitlesEnabled ? 'rgba(208, 188, 255, 0.08)' : 'transparent',
              }}
            >
              <ListItemText primary="Off" />
            </ListItemButton>

            {/* Subtitle tracks list */}
            {subtitleTracks.map((track, idx) => {
              const isSelected = subtitlesEnabled && idx === currentSubtitleTrackIndex;
              return (
                <ListItemButton
                  key={track.id}
                  onClick={() => {
                    setSubtitlesEnabled(true);
                    setCurrentSubtitleTrackIndex(idx);
                    handleClose();
                  }}
                  sx={{
                    borderLeft: '4px solid',
                    borderColor: isSelected ? 'primary.main' : 'transparent',
                    backgroundColor: isSelected ? 'rgba(208, 188, 255, 0.08)' : 'transparent',
                  }}
                >
                  <ListItemText primary={track.label} />
                </ListItemButton>
              );
            })}

            {subtitleTracks.length === 0 && (
              <Box sx={{ p: 2, textAlign: 'center', opacity: 0.6, fontSize: '0.8rem' }}>
                No subtitles loaded. Open the Playlist Drawer to load SRT/VTT files.
              </Box>
            )}
          </List>
        </Box>
      )}

      {/* ASPECT RATIO SUB-MENU */}
      {page === 'aspect' && (
        <Box sx={{ py: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', px: 2, py: 1, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            <IconButton onClick={handleBack} size="small" sx={{ mr: 1, color: 'inherit' }}>
              <span className="material-symbols-outlined">arrow_back</span>
            </IconButton>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              Aspect ratio
            </Typography>
          </Box>

          <Box sx={{ maxHeight: 240, overflowY: 'auto' }}>
            <List disablePadding>
              {([
                { value: 'fit', label: 'Fit (Default)' },
                { value: 'fill', label: 'Fill (Cover)' },
                { value: 'stretch', label: 'Stretch' },
                { value: 'original', label: 'Original Size' },
                { value: '16:9', label: '16:9' },
                { value: '4:3', label: '4:3' },
                { value: '21:9', label: '21:9' },
                { value: '1:1', label: '1:1' },
              ] as { value: AspectRatioType; label: string }[]).map((item) => {
                const isSelected = aspectRatio === item.value;
                return (
                  <ListItemButton
                    key={item.value}
                    onClick={() => {
                      setAspectRatio(item.value);
                      handleClose();
                    }}
                    sx={{
                      borderLeft: '4px solid',
                      borderColor: isSelected ? 'primary.main' : 'transparent',
                      backgroundColor: isSelected ? 'rgba(208, 188, 255, 0.08)' : 'transparent',
                    }}
                  >
                    <ListItemText primary={item.label} />
                  </ListItemButton>
                );
              })}
            </List>
          </Box>
        </Box>
      )}

      {/* QUALITY SUB-MENU */}
      {page === 'quality' && (
        <Box sx={{ py: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', px: 2, py: 1, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            <IconButton onClick={handleBack} size="small" sx={{ mr: 1, color: 'inherit' }}>
              <span className="material-symbols-outlined">arrow_back</span>
            </IconButton>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              Quality
            </Typography>
          </Box>

          <List disablePadding>
            {qualities.map((q) => {
              const isSelected = currentQuality === q;
              return (
                <ListItemButton
                  key={q}
                  onClick={() => {
                    setCurrentQuality(q);
                    handleClose();
                  }}
                  sx={{
                    borderLeft: '4px solid',
                    borderColor: isSelected ? 'primary.main' : 'transparent',
                    backgroundColor: isSelected ? 'rgba(208, 188, 255, 0.08)' : 'transparent',
                  }}
                >
                  <ListItemText primary={q} />
                </ListItemButton>
              );
            })}
          </List>
        </Box>
      )}
    </Popover>
  );
};
