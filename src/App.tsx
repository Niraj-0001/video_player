import React, { useMemo } from 'react';
import { VideoPlayerProvider, useVideoPlayer } from './context/VideoPlayerContext';
import { VideoPlayerContainer } from './components/VideoPlayerContainer';
import { getTheme } from './theme';
import {
  ThemeProvider,
  CssBaseline,
  Box,
  Typography,
  Paper,
  Button,
  AppBar,
  Toolbar,
  Container,
  useMediaQuery,
} from '@mui/material';
import type { PaletteMode } from '@mui/material';

const ThemedApp: React.FC = () => {
  const {
    themeMode,
    currentVideo,
    isTheaterMode,
    isPlaylistOpen,
    setIsPlaylistOpen,
    setIsSettingsOpen,
    loadLocalFile,
  } = useVideoPlayer();

  // Resolve Auto System Theme
  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)');
  
  const activePaletteMode = useMemo<PaletteMode>(() => {
    if (themeMode === 'auto') {
      return prefersDarkMode ? 'dark' : 'light';
    }
    return themeMode;
  }, [themeMode, prefersDarkMode]);

  // Construct theme
  const theme = useMemo(() => getTheme(activePaletteMode), [activePaletteMode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      
      <Box
        sx={{
          minHeight: '100vh',
          backgroundColor: 'background.default',
          color: 'text.primary',
          display: 'flex',
          flexDirection: 'column',
          transition: 'background-color 0.3s, color 0.3s',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Floating Background Orbs for Premium Aesthetics */}
        {!isTheaterMode && (
          <>
            <Box
              className="glowing-orb"
              sx={{
                width: 380,
                height: 380,
                background: 'radial-gradient(circle, rgba(168, 85, 247, 0.08) 0%, rgba(0,0,0,0) 70%)',
                top: '5%',
                left: '-10%',
              }}
            />
            <Box
              className="glowing-orb"
              sx={{
                width: 480,
                height: 480,
                background: 'radial-gradient(circle, rgba(99, 102, 241, 0.06) 0%, rgba(0,0,0,0) 70%)',
                bottom: '10%',
                right: '-10%',
                animationDelay: '-5s',
              }}
            />
          </>
        )}

        {/* Main App Bar (Hidden in Theater / Fullscreen Mode) */}
        {!isTheaterMode && (
          <AppBar
            position="static"
            elevation={0}
            className="glass-panel"
            sx={{
              backgroundColor: 'rgba(24, 22, 28, 0.4) !important',
              borderBottom: '1px solid rgba(255,255,255,0.06) !important',
              color: 'text.primary',
            }}
          >
            <Toolbar sx={{ justifyContent: 'space-between' }}>
              <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1.5, alignItems: 'center' }}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '12px',
                    backgroundColor: 'primary.main',
                    color: 'primary.contrastText',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 14px rgba(103, 80, 164, 0.3)',
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>movie</span>
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: '-0.5px', color: 'primary.main' }}>
                  Universal Player
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1.5 }}>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<span className="material-symbols-outlined">playlist_play</span>}
                  onClick={() => setIsPlaylistOpen(!isPlaylistOpen)}
                  sx={{ borderRadius: '100px', borderColor: 'rgba(255,255,255,0.15)', color: '#ffffff' }}
                >
                  Playlist Queue
                </Button>
                
                <Button
                  variant="outlined"
                  size="small"
                  color="secondary"
                  startIcon={<span className="material-symbols-outlined">settings</span>}
                  onClick={() => setIsSettingsOpen(true)}
                  sx={{ borderRadius: '100px', borderColor: 'rgba(255,255,255,0.15)', color: '#ffffff' }}
                >
                  App Settings
                </Button>
              </Box>
            </Toolbar>
          </AppBar>
        )}

        {/* Workspace Layout */}
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            py: isTheaterMode ? 0 : 4,
            px: isTheaterMode ? 0 : { xs: 2, md: 4 },
            zIndex: 2,
          }}
        >
          {isTheaterMode ? (
            /* Theater Mode: Full viewport width wrapper */
            <Box sx={{ width: '100vw', height: '80vh', position: 'relative' }}>
              <VideoPlayerContainer />
            </Box>
          ) : (
            /* Normal Mode: Grid Layout */
            <Container maxWidth="lg" disableGutters sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {/* Video Player Card */}
              <Paper
                elevation={0}
                className="glass-panel"
                sx={{
                  width: '100%',
                  aspectRatio: '16/9',
                  borderRadius: '24px',
                  overflow: 'hidden',
                  backgroundColor: '#000000',
                  boxShadow: '0 20px 60px rgba(0, 0, 0, 0.4) !important',
                }}
              >
                <VideoPlayerContainer />
              </Paper>

              {/* Information Row */}
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 3 }}>
                <Box sx={{ gridColumn: { xs: 'span 12', md: 'span 7' } }}>
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 700, mb: 1, letterSpacing: '-0.2px' }}>
                      {currentVideo ? currentVideo.title : 'Welcome to Universal Player'}
                    </Typography>
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      Active Source:{' '}
                      <b style={{ color: '#d0bcff' }}>{currentVideo ? (currentVideo.type === 'youtube' ? 'YouTube Stream' : 'Local Direct File') : 'None'}</b>
                    </Typography>

                    <Paper
                      variant="outlined"
                      className="glass-panel"
                      sx={{
                        p: 2.5,
                        borderRadius: '16px',
                        backgroundColor: 'rgba(255, 255, 255, 0.02) !important',
                      }}
                    >
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5, display: 'flex', alignItems: 'center', gap: 1, color: 'primary.main' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>info</span>
                        Interactive Gesture Controls
                      </Typography>
                      <Typography variant="body2" color="text.secondary" component="div">
                        <ul style={{ paddingLeft: '1.2rem', margin: 0 }}>
                          <li style={{ marginBottom: '6px' }}><b>Pinch / Scroll</b> on the video container to zoom.</li>
                          <li style={{ marginBottom: '6px' }}><b>Drag while zoomed</b> to pan and inspect specific details.</li>
                          <li style={{ marginBottom: '6px' }}><b>Left-side Swipe up/down</b> to adjust panel brightness.</li>
                          <li style={{ marginBottom: '6px' }}><b>Right-side Swipe up/down</b> to adjust sound volume.</li>
                          <li style={{ marginBottom: '6px' }}><b>Horizontal Swipe</b> to seek backward/forward quickly.</li>
                          <li style={{ marginBottom: '6px' }}><b>Double click</b> on center to toggle fullscreen.</li>
                          <li style={{ marginBottom: '6px' }}><b>Long-press hold</b> to accelerate video to 2x speed.</li>
                        </ul>
                      </Typography>
                    </Paper>
                  </Box>
                </Box>

                <Box sx={{ gridColumn: { xs: 'span 12', md: 'span 5' } }}>
                  <Paper
                    variant="outlined"
                    className="glass-panel"
                    sx={{
                      p: 3,
                      borderRadius: '16px',
                      height: '100%',
                      backgroundColor: 'rgba(255, 255, 255, 0.02) !important',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                    }}
                  >
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1, color: 'primary.main' }}>
                      <span className="material-symbols-outlined">rocket_launch</span>
                      Drag & Drop Loader
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                      Drop any standard video file (MP4, WebM, Ogg) anywhere on the video canvas to instantly render and watch.
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1.5 }}>
                      <Button
                        variant="contained"
                        component="label"
                        startIcon={<span className="material-symbols-outlined">upload_file</span>}
                        sx={{ borderRadius: '100px', boxShadow: '0 4px 14px rgba(103, 80, 164, 0.25)' }}
                      >
                        Select Video
                        <input
                          type="file"
                          hidden
                          accept="video/*"
                          onChange={(e) => {
                            if (e.target.files && e.target.files.length > 0) {
                              loadLocalFile(e.target.files[0]);
                            }
                          }}
                        />
                      </Button>

                      <Button
                        variant="outlined"
                        onClick={() => setIsPlaylistOpen(true)}
                        startIcon={<span className="material-symbols-outlined">playlist_add</span>}
                        sx={{ borderRadius: '100px', borderColor: 'rgba(255,255,255,0.15)', color: '#ffffff' }}
                      >
                        Explore Playlist
                      </Button>
                    </Box>
                  </Paper>
                </Box>
              </Box>
            </Container>
          )}
        </Box>
      </Box>
    </ThemeProvider>
  );
};

const App: React.FC = () => {
  return (
    <VideoPlayerProvider>
      <ThemedApp />
    </VideoPlayerProvider>
  );
};

export default App;
