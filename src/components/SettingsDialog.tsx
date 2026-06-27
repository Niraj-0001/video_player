import React, { useState } from 'react';
import { useVideoPlayer } from '../context/VideoPlayerContext';
import type { ThemeMode } from '../context/VideoPlayerContext';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Tabs,
  Tab,
  Box,
  Typography,
  FormControl,
  Select,
  MenuItem,
  InputLabel,
  Slider,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const CustomTabPanel = (props: TabPanelProps) => {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`app-settings-tabpanel-${index}`}
      aria-labelledby={`app-settings-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3, px: 1 }}>{children}</Box>}
    </div>
  );
};

export const SettingsDialog: React.FC = () => {
  const {
    isSettingsOpen,
    setIsSettingsOpen,
    subtitleStyles,
    setSubtitleStyles,
    themeMode,
    setThemeMode,
    clearHistory,
  } = useVideoPlayer();

  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleClose = () => {
    setIsSettingsOpen(false);
  };

  const resetAllPreferences = () => {
    setThemeMode('dark');
    setSubtitleStyles({
      fontSize: 20,
      color: '#ffffff',
      backgroundColor: 'rgba(0, 0, 0, 0.65)',
      textShadow: '0 2px 4px rgba(0, 0, 0, 0.8)',
      positionY: 10,
    });
  };

  const subtitleColors = [
    { value: '#ffffff', label: 'White' },
    { value: '#ffff00', label: 'Yellow' },
    { value: '#00ff00', label: 'Green' },
    { value: '#00ffff', label: 'Cyan' },
    { value: '#ff0000', label: 'Red' },
  ];

  const subtitleBgs = [
    { value: 'rgba(0, 0, 0, 0.65)', label: 'Semi-transparent Black' },
    { value: 'rgba(0, 0, 0, 1)', label: 'Solid Black' },
    { value: 'transparent', label: 'Transparent' },
    { value: 'rgba(51, 102, 204, 0.6)', label: 'Semi-transparent Blue' },
  ];

  const shortcutsList = [
    { key: 'Space / K', desc: 'Play / Pause' },
    { key: 'Arrow Left / Right', desc: 'Seek backwards / forwards 5 seconds' },
    { key: 'Arrow Up / Down', desc: 'Volume up / down 5%' },
    { key: 'J / L', desc: 'Seek backward / forward 10 seconds' },
    { key: 'F', desc: 'Toggle Fullscreen' },
    { key: 'M', desc: 'Toggle Mute' },
    { key: 'C', desc: 'Toggle Captions' },
    { key: '0 - 9', desc: 'Seek to 0% - 90% of the video duration' },
    { key: '< / >', desc: 'Decrease / increase playback speed' },
    { key: 'R', desc: 'Reset zoom and pan coordinates' },
    { key: 'Z', desc: 'Cycle aspect ratios' },
  ];

  return (
    <Dialog
      open={isSettingsOpen}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="app-settings-title"
      slotProps={{
        paper: {
          sx: {
            backgroundColor: 'background.paper',
            color: 'text.primary',
          },
        },
      }}
    >
      <DialogTitle id="app-settings-title" sx={{ pb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
        <span className="material-symbols-outlined" style={{ color: '#d0bcff' }}>settings_accessibility</span>
        Application Settings
      </DialogTitle>
      
      <DialogContent sx={{ p: 0 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            borderBottom: 1,
            borderColor: 'divider',
            '& .MuiTab-root': { fontWeight: 500, fontSize: '0.85rem' },
          }}
        >
          <Tab label="Appearance & History" />
          <Tab label="Caption Customization" />
          <Tab label="Keyboard Shortcuts" />
        </Tabs>

        {/* Tab 1: Appearance & History */}
        <CustomTabPanel value={activeTab} index={0}>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 3 }}>
            <Box sx={{ gridColumn: 'span 12' }}>
              <FormControl fullWidth size="small">
                <InputLabel id="app-theme-select-label">UI Theme Mode</InputLabel>
                <Select
                  labelId="app-theme-select-label"
                  value={themeMode}
                  label="UI Theme Mode"
                  onChange={(e) => setThemeMode(e.target.value as ThemeMode)}
                >
                  <MenuItem value="light">Light Mode</MenuItem>
                  <MenuItem value="dark">Dark Mode</MenuItem>
                  <MenuItem value="auto">Auto System Theme</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <Box sx={{ gridColumn: 'span 12' }}>
              <Divider sx={{ my: 1 }} />
              <Typography variant="subtitle2" gutterBottom>Session History</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                Clear recently played local videos and YouTube stream logs from your search queue memory.
              </Typography>
              <Button variant="outlined" color="error" size="small" onClick={clearHistory}>
                Clear Recently Played History
              </Button>
            </Box>
          </Box>
        </CustomTabPanel>

        {/* Tab 2: Subtitle Visual Styling */}
        <CustomTabPanel value={activeTab} index={1}>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 2.5 }}>
            <Box sx={{ gridColumn: { xs: 'span 12', sm: 'span 6' } }}>
              <FormControl fullWidth size="small">
                <InputLabel id="app-sub-color-label">Subtitle Color</InputLabel>
                <Select
                  labelId="app-sub-color-label"
                  value={subtitleStyles.color}
                  label="Subtitle Color"
                  onChange={(e) => setSubtitleStyles({ color: e.target.value })}
                >
                  {subtitleColors.map((color) => (
                    <MenuItem key={color.value} value={color.value}>
                      {color.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box sx={{ gridColumn: { xs: 'span 12', sm: 'span 6' } }}>
              <FormControl fullWidth size="small">
                <InputLabel id="app-sub-bg-label">Background Style</InputLabel>
                <Select
                  labelId="app-sub-bg-label"
                  value={subtitleStyles.backgroundColor}
                  label="Background Style"
                  onChange={(e) => setSubtitleStyles({ backgroundColor: e.target.value })}
                >
                  {subtitleBgs.map((bg) => (
                    <MenuItem key={bg.value} value={bg.value}>
                      {bg.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box sx={{ gridColumn: 'span 12', mt: 1 }}>
              <Typography variant="caption" sx={{ opacity: 0.8 }} id="app-sub-size-slider">
                Font Size ({subtitleStyles.fontSize}px)
              </Typography>
              <Slider
                aria-labelledby="app-sub-size-slider"
                value={subtitleStyles.fontSize}
                onChange={(_, val) => setSubtitleStyles({ fontSize: val as number })}
                min={12}
                max={40}
                step={1}
                valueLabelDisplay="auto"
              />
            </Box>

            <Box sx={{ gridColumn: 'span 12' }}>
              <Typography variant="caption" sx={{ opacity: 0.8 }} id="app-sub-pos-slider">
                Vertical Offset ({subtitleStyles.positionY}% from bottom)
              </Typography>
              <Slider
                aria-labelledby="app-sub-pos-slider"
                value={subtitleStyles.positionY}
                onChange={(_, val) => setSubtitleStyles({ positionY: val as number })}
                min={5}
                max={40}
                step={1}
                valueLabelDisplay="auto"
              />
            </Box>
          </Box>
        </CustomTabPanel>

        {/* Tab 3: Keybind Shortcuts List */}
        <CustomTabPanel value={activeTab} index={2}>
          <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 260, borderRadius: '12px' }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Key Shortcut</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Action Description</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {shortcutsList.map((row) => (
                  <TableRow key={row.key} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                    <TableCell component="th" scope="row">
                      <code>{row.key}</code>
                    </TableCell>
                    <TableCell>{row.desc}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CustomTabPanel>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, pt: 1, justifyContent: 'space-between' }}>
        <Button variant="text" size="medium" onClick={resetAllPreferences}>
          Reset Preferences
        </Button>
        <Button variant="contained" color="primary" size="medium" onClick={handleClose}>
          Done
        </Button>
      </DialogActions>
    </Dialog>
  );
};
