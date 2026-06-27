import React, { useState, useRef } from 'react';
import { useVideoPlayer } from '../context/VideoPlayerContext';
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  TextField,
  Button,
  Tabs,
  Tab,
} from '@mui/material';

export const PlaylistPanel: React.FC = () => {
  const {
    playerContainerRef,
    isPlaylistOpen,
    setIsPlaylistOpen,
    playlist,
    currentPlaylistItemIndex,
    loadVideo,
    recentVideos,
    removeFromPlaylist,
    reorderPlaylist,
    loadYouTubeUrl,
    loadLocalFile,
    loadSubtitleFile,
  } = useVideoPlayer();

  const [activeTab, setActiveTab] = useState(0);
  const [ytUrl, setYtUrl] = useState('');
  const [error, setError] = useState('');

  // Drag and Drop reordering state
  const draggedItemIdxRef = useRef<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  const handleClose = () => {
    setIsPlaylistOpen(false);
  };

  const handleAddYouTube = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ytUrl.trim()) return;

    const success = loadYouTubeUrl(ytUrl);
    if (success) {
      setYtUrl('');
      setError('');
    } else {
      setError('Invalid YouTube Link or Video ID');
    }
  };

  const handleLocalFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      loadLocalFile(e.target.files[0]);
    }
  };

  const handleSubtitleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      loadSubtitleFile(e.target.files[0]);
    }
  };

  // Drag handlers
  const handleDragStart = (e: React.DragEvent, idx: number) => {
    draggedItemIdxRef.current = idx;
    // Set feedback ghost image transparency if wanted
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    if (draggedItemIdxRef.current === null) return;
    
    if (draggedItemIdxRef.current !== idx) {
      reorderPlaylist(draggedItemIdxRef.current, idx);
      draggedItemIdxRef.current = idx; // Update reference index
      setDragOverIdx(idx);
    }
  };

  const handleDragEnd = () => {
    draggedItemIdxRef.current = null;
    setDragOverIdx(null);
  };

  return (
    <Drawer
      container={playerContainerRef.current}
      anchor="right"
      open={isPlaylistOpen}
      onClose={handleClose}
      variant="temporary"
      slotProps={{
        paper: {
          sx: {
            width: { xs: '100%', sm: 360 },
            backgroundColor: 'rgba(28, 27, 31, 0.95)',
            color: '#e6e1e5',
            backdropFilter: 'blur(15px)',
            backgroundImage: 'none',
            boxShadow: '-4px 0 30px rgba(0,0,0,0.5)',
            display: 'flex',
            flexDirection: 'column',
            borderLeft: '1px solid rgba(255, 255, 255, 0.08)',
            position: 'absolute', // Ensures positioning fits inside fullscreen DOM
          },
        },
      }}
    >
      {/* Drawer Header */}
      <Box
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
          <span className="material-symbols-outlined" style={{ color: '#d0bcff' }}>playlist_play</span>
          Media Playlist
        </Typography>
        <IconButton onClick={handleClose} sx={{ color: 'inherit' }}>
          <span className="material-symbols-outlined">close</span>
        </IconButton>
      </Box>

      {/* Tabs for Queue vs History */}
      <Tabs
        value={activeTab}
        onChange={(_, val) => setActiveTab(val)}
        variant="fullWidth"
        sx={{
          borderBottom: 1,
          borderColor: 'rgba(255, 255, 255, 0.1)',
          '& .MuiTab-root': { color: '#cac4d0', '&.Mui-selected': { color: '#d0bcff' } },
          '& .MuiTabs-indicator': { backgroundColor: '#d0bcff' },
        }}
      >
        <Tab label="Play Queue" sx={{ fontWeight: 500 }} />
        <Tab label="History" sx={{ fontWeight: 500 }} />
      </Tabs>

      {/* Tab Panels */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto', py: 1 }}>
        {activeTab === 0 ? (
          /* Play Queue (with Drag and Drop Reordering) */
          <List disablePadding>
            {playlist.map((item, idx) => {
              const isPlaying = idx === currentPlaylistItemIndex;
              const isDraggingOver = dragOverIdx === idx;
              
              return (
                <ListItem
                  key={item.id}
                  disablePadding
                  draggable
                  onDragStart={(e) => handleDragStart(e, idx)}
                  onDragOver={(e) => handleDragOver(e, idx)}
                  onDragEnd={handleDragEnd}
                  secondaryAction={
                    playlist.length > 1 && (
                      <IconButton
                        edge="end"
                        aria-label="delete"
                        onClick={() => removeFromPlaylist(item.id)}
                        sx={{ color: '#cac4d0', '&:hover': { color: 'error.main' } }}
                      >
                        <span className="material-symbols-outlined">delete</span>
                      </IconButton>
                    )
                  }
                  sx={{
                    borderLeft: '4px solid',
                    borderColor: isPlaying ? 'primary.main' : 'transparent',
                    backgroundColor: isPlaying
                      ? 'rgba(208, 188, 255, 0.08)'
                      : isDraggingOver
                      ? 'rgba(255, 255, 255, 0.06)'
                      : 'transparent',
                    cursor: 'grab',
                    transition: 'background-color 0.2s, border-color 0.2s',
                    '&:active': { cursor: 'grabbing' },
                    '&:hover .drag-handle-grip': { opacity: 0.8 },
                  }}
                >
                  <ListItemButton onClick={() => loadVideo(item)} sx={{ pr: 6, pl: 1 }}>
                    {/* Drag Grip Indicator */}
                    <Box
                      className="drag-handle-grip"
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mr: 0.5,
                        color: '#cac4d0',
                        opacity: 0.3,
                        transition: 'opacity 0.2s',
                      }}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                        drag_indicator
                      </span>
                    </Box>

                    <span
                      className="material-symbols-outlined"
                      style={{
                        marginRight: '12px',
                        color: isPlaying ? '#d0bcff' : '#cac4d0',
                      }}
                    >
                      {item.type === 'youtube' ? 'smart_display' : 'movie'}
                    </span>
                    <ListItemText
                      primary={
                        <Typography
                          noWrap
                          sx={{
                            fontSize: '0.875rem',
                            fontWeight: isPlaying ? 600 : 400,
                            color: isPlaying ? '#d0bcff' : 'text.primary',
                          }}
                        >
                          {item.title}
                        </Typography>
                      }
                      secondary={
                        <Typography variant="body2" sx={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.45)' }}>
                          {item.type === 'youtube' ? 'YouTube streaming' : 'Local file'}
                        </Typography>
                      }
                    />
                  </ListItemButton>
                </ListItem>
              );
            })}
            
            {playlist.length === 0 && (
              <Box sx={{ p: 3, textAlign: 'center', opacity: 0.6 }}>
                Queue is empty. Load videos below.
              </Box>
            )}
          </List>
        ) : (
          /* Watch History */
          <List disablePadding>
            {recentVideos.map((item) => (
              <ListItem key={item.id} disablePadding>
                <ListItemButton onClick={() => loadVideo(item as any)}>
                  <span className="material-symbols-outlined" style={{ marginRight: '12px', color: '#cac4d0' }}>
                    history
                  </span>
                  <ListItemText
                    primary={
                      <Typography noWrap sx={{ fontSize: '0.875rem' }}>
                        {item.title}
                      </Typography>
                    }
                    secondary={
                      <Typography variant="body2" sx={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.45)' }}>
                        {`Watched to ${Math.round((item.lastPosition / (item.duration || 1)) * 100)}%`}
                      </Typography>
                    }
                  />
                </ListItemButton>
              </ListItem>
            ))}

            {recentVideos.length === 0 && (
              <Box sx={{ p: 3, textAlign: 'center', opacity: 0.6 }}>
                History is empty.
              </Box>
            )}
          </List>
        )}
      </Box>

      {/* Load Media Actions Footer */}
      <Box
        sx={{
          p: 2.5,
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          backgroundColor: 'rgba(20, 18, 24, 0.95)',
        }}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5, color: '#d0bcff' }}>
          Add Custom Media
        </Typography>

        {/* Load YouTube URL */}
        <Box component="form" onSubmit={handleAddYouTube} sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1 }}>
            <TextField
              placeholder="YouTube URL or Video ID"
              size="small"
              value={ytUrl}
              onChange={(e) => setYtUrl(e.target.value)}
              error={!!error}
              helperText={error}
              fullWidth
              sx={{
                '& .MuiInputBase-root': {
                  borderRadius: '100px',
                  color: '#ffffff',
                  backgroundColor: 'rgba(255,255,255,0.06)',
                },
                '& .MuiFormHelperText-root': { mx: 1.5, my: 0.25 },
              }}
            />
            <Button
              type="submit"
              variant="contained"
              sx={{ minWidth: '70px', borderRadius: '100px' }}
            >
              Add
            </Button>
          </Box>
        </Box>

        {/* Select Local Video File */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Button
            variant="outlined"
            component="label"
            fullWidth
            startIcon={<span className="material-symbols-outlined">upload_file</span>}
            sx={{ borderRadius: '100px', color: '#e6e1e5', borderColor: 'rgba(255,255,255,0.2)' }}
          >
            Choose Local Video
            <input
              type="file"
              hidden
              accept="video/*"
              onChange={handleLocalFileSelect}
            />
          </Button>

          {/* Select Subtitles (SRT/VTT) */}
          <Button
            variant="outlined"
            component="label"
            fullWidth
            color="secondary"
            startIcon={<span className="material-symbols-outlined">subtitles</span>}
            sx={{ borderRadius: '100px', color: '#e6e1e5', borderColor: 'rgba(255,255,255,0.2)' }}
          >
            Load Subtitles (SRT/VTT)
            <input
              type="file"
              hidden
              accept=".srt,.vtt"
              onChange={handleSubtitleSelect}
            />
          </Button>
        </Box>
      </Box>
    </Drawer>
  );
};
