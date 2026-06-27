import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { parseSubtitles } from '../utils/subtitleParser';
import type { SubtitleCue } from '../utils/subtitleParser';

export type VideoSourceType = 'local' | 'youtube';
export type AspectRatioType = 'fit' | 'fill' | 'stretch' | 'original' | '16:9' | '4:3' | '21:9' | '1:1' | 'auto';
export type LoopMode = 'none' | 'one' | 'all';
export type ThemeMode = 'light' | 'dark' | 'auto';

export interface PlaylistItem {
  id: string;
  title: string;
  url: string; // URL string or object URL
  type: VideoSourceType;
  file?: File; // Present if loaded from local picker
  subtitleUrl?: string;
  subtitleContent?: string;
}

export interface SubtitleTrack {
  id: string;
  label: string;
  lang: string;
  url?: string;
  content?: string;
  cues: SubtitleCue[];
}

export interface SubtitleStyles {
  fontSize: number; // in px or %
  color: string;
  backgroundColor: string;
  textShadow: string;
  positionY: number; // percentage from bottom (e.g. 5 to 50)
}

export interface HistoryItem {
  id: string;
  title: string;
  url: string;
  type: VideoSourceType;
  lastPosition: number;
  duration: number;
  timestamp: number;
}

interface GestureNotification {
  type: 'volume' | 'brightness' | 'seek' | 'speed' | 'zoom' | 'aspect';
  value: string;
  icon: string;
}

interface VideoPlayerContextProps {
  // References
  playerContainerRef: React.RefObject<HTMLDivElement | null>;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  ambientVideoRef: React.RefObject<HTMLVideoElement | null>;
  youtubeContainerRef: React.RefObject<HTMLDivElement | null>;

  // Source & Playlist State
  playlist: PlaylistItem[];
  currentPlaylistItemIndex: number;
  currentVideo: PlaylistItem | null;
  recentVideos: HistoryItem[];
  videoSource: VideoSourceType;
  setVideoSource: (type: VideoSourceType) => void;
  loadVideo: (item: PlaylistItem) => void;
  loadLocalFile: (file: File) => void;
  loadYouTubeUrl: (url: string) => boolean;
  addToPlaylist: (item: PlaylistItem) => void;
  removeFromPlaylist: (id: string) => void;
  reorderPlaylist: (startIndex: number, endIndex: number) => void;
  nextVideo: () => void;
  prevVideo: () => void;
  clearHistory: () => void;

  // Playback Control States
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  togglePlay: () => void;
  currentTime: number;
  setCurrentTime: (time: number) => void;
  seekTo: (time: number) => void;
  duration: number;
  setDuration: (dur: number) => void;
  bufferedRanges: { start: number; end: number }[];
  setBufferedRanges: (ranges: { start: number; end: number }[]) => void;
  volume: number;
  setVolume: (vol: number) => void;
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
  toggleMute: () => void;
  playbackRate: number;
  setPlaybackRate: (rate: number) => void;
  loopMode: LoopMode;
  setLoopMode: (mode: LoopMode) => void;
  isBuffering: boolean;
  setIsBuffering: (buffering: boolean) => void;
  qualities: string[];
  currentQuality: string;
  setCurrentQuality: (quality: string) => void;
  audioTracks: string[];
  currentAudioTrack: string;
  setCurrentAudioTrack: (track: string) => void;

  // UI Modes & Styling
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  isControlsVisible: boolean;
  setIsControlsVisible: (visible: boolean) => void;
  isFullscreen: boolean;
  setIsFullscreen: (fullscreen: boolean) => void;
  toggleFullscreen: () => void;
  isTheaterMode: boolean;
  setIsTheaterMode: (theater: boolean) => void;
  toggleTheater: () => void;
  isMiniPlayer: boolean;
  setIsMiniPlayer: (mini: boolean) => void;
  toggleMiniPlayer: () => void;
  isPlaylistOpen: boolean;
  setIsPlaylistOpen: (open: boolean) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;

  // Video Transform States
  aspectRatio: AspectRatioType;
  setAspectRatio: (ratio: AspectRatioType) => void;
  zoomLevel: number;
  setZoomLevel: (zoom: number) => void;
  zoomPan: { x: number; y: number };
  setZoomPan: (pan: { x: number; y: number } | ((prev: { x: number; y: number }) => { x: number; y: number })) => void;
  resetZoomPan: () => void;

  // Subtitle States
  subtitlesEnabled: boolean;
  setSubtitlesEnabled: (enabled: boolean) => void;
  subtitleTracks: SubtitleTrack[];
  currentSubtitleTrackIndex: number;
  setCurrentSubtitleTrackIndex: (index: number) => void;
  subtitleStyles: SubtitleStyles;
  setSubtitleStyles: (styles: Partial<SubtitleStyles>) => void;
  loadSubtitleFile: (file: File) => void;
  activeSubtitleText: string;

  // Simulated Brightness
  brightness: number;
  setBrightness: (level: number) => void;

  // Gesture Notifications
  gestureNotification: GestureNotification | null;
  showGestureNotification: (type: GestureNotification['type'], value: string, icon: string) => void;

  // Youtube API control hook target
  ytPlayerInstance: any;
  setYtPlayerInstance: (instance: any) => void;
}

const VideoPlayerContext = createContext<VideoPlayerContextProps | undefined>(undefined);

// Initial Sample Playlist items
const DEFAULT_PLAYLIST: PlaylistItem[] = [
  {
    id: 'bunny',
    title: 'Big Buck Bunny (Animation)',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    type: 'local',
  },
  {
    id: 'sintel',
    title: 'Sintel (Open Movie)',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    type: 'local',
  },
  {
    id: 'tears',
    title: 'Tears of Steel (Sci-Fi)',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    type: 'local',
  },
  {
    id: 'md3-intro',
    title: 'Google Material Design 3 Introduction',
    url: 'https://www.youtube.com/watch?v=kYJvE6d4D3g',
    type: 'youtube',
  },
  {
    id: 'nature-drone',
    title: 'Nature Drone Footage 4K',
    url: 'https://www.youtube.com/watch?v=95jZq2A4F4c',
    type: 'youtube',
  }
];

export const VideoPlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // References
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const ambientVideoRef = useRef<HTMLVideoElement | null>(null);
  const youtubeContainerRef = useRef<HTMLDivElement | null>(null);

  // States with Local Storage restoration where appropriate
  const [playlist, setPlaylist] = useState<PlaylistItem[]>(() => {
    const saved = localStorage.getItem('uvp_playlist');
    return saved ? JSON.parse(saved) : DEFAULT_PLAYLIST;
  });
  
  const [currentPlaylistItemIndex, setCurrentPlaylistItemIndex] = useState<number>(0);
  const [recentVideos, setRecentVideos] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem('uvp_history');
    return saved ? JSON.parse(saved) : [];
  });

  const [videoSource, setVideoSourceState] = useState<VideoSourceType>('local');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTimeState] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [bufferedRanges, setBufferedRanges] = useState<{ start: number; end: number }[]>([]);
  
  const [volume, setVolumeState] = useState<number>(() => {
    const saved = localStorage.getItem('uvp_volume');
    return saved ? parseFloat(saved) : 0.8;
  });
  
  const [isMuted, setIsMutedState] = useState<boolean>(() => {
    const saved = localStorage.getItem('uvp_muted');
    return saved === 'true';
  });

  const [playbackRate, setPlaybackRateState] = useState<number>(1.0);
  const [loopMode, setLoopMode] = useState<LoopMode>('none');
  const [isBuffering, setIsBuffering] = useState<boolean>(false);
  const [qualities, _setQualities] = useState<string[]>(['Auto', '1080p', '720p', '480p', '360p']);
  const [currentQuality, setCurrentQuality] = useState<string>('Auto');
  const [audioTracks, _setAudioTracks] = useState<string[]>(['Default']);
  const [currentAudioTrack, setCurrentAudioTrack] = useState<string>('Default');

  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => {
    return (localStorage.getItem('uvp_theme') as ThemeMode) || 'dark';
  });
  
  const [isControlsVisible, setIsControlsVisible] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreenState] = useState<boolean>(false);
  const [isTheaterMode, setIsTheaterMode] = useState<boolean>(false);
  const [isMiniPlayer, setIsMiniPlayer] = useState<boolean>(false);
  const [isPlaylistOpen, setIsPlaylistOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // Aspect Ratio & Zoom
  const [aspectRatio, setAspectRatio] = useState<AspectRatioType>('fit');
  const [zoomLevel, setZoomLevelState] = useState<number>(1.0);
  const [zoomPan, setZoomPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Subtitles
  const [subtitlesEnabled, setSubtitlesEnabled] = useState<boolean>(() => {
    return localStorage.getItem('uvp_captions_enabled') === 'true';
  });
  const [subtitleTracks, setSubtitleTracks] = useState<SubtitleTrack[]>([]);
  const [currentSubtitleTrackIndex, setCurrentSubtitleTrackIndex] = useState<number>(-1);
  const [subtitleStyles, setSubtitleStylesState] = useState<SubtitleStyles>(() => {
    const saved = localStorage.getItem('uvp_sub_styles');
    return saved ? JSON.parse(saved) : {
      fontSize: 20,
      color: '#ffffff',
      backgroundColor: 'rgba(0, 0, 0, 0.65)',
      textShadow: '0 2px 4px rgba(0, 0, 0, 0.8)',
      positionY: 10,
    };
  });
  const [activeSubtitleText, setActiveSubtitleText] = useState<string>('');

  // Brightness
  const [brightness, setBrightness] = useState<number>(100);

  // Notifications
  const [gestureNotification, setGestureNotification] = useState<GestureNotification | null>(null);
  const notificationTimeoutRef = useRef<number | null>(null);

  // YouTube Adapter Instance
  const [ytPlayerInstance, setYtPlayerInstance] = useState<any>(null);

  // Mouse Inactivity control
  const controlsTimeoutRef = useRef<number | null>(null);

  // Current Video convenience getter
  const currentVideo = playlist[currentPlaylistItemIndex] || null;

  // Save playlist & history changes
  useEffect(() => {
    localStorage.setItem('uvp_playlist', JSON.stringify(playlist));
  }, [playlist]);

  useEffect(() => {
    localStorage.setItem('uvp_history', JSON.stringify(recentVideos));
  }, [recentVideos]);

  // Sync Video Source based on current index
  useEffect(() => {
    if (currentVideo) {
      setVideoSourceState(currentVideo.type);
      setDuration(0);
      setCurrentTimeState(0);
      setBufferedRanges([]);
      setIsBuffering(false);
      
      // Auto-load matching embedded subtitle if exists
      if (currentVideo.subtitleContent) {
        const parsed = parseSubtitles(currentVideo.subtitleContent);
        setSubtitleTracks([{
          id: 'custom',
          label: 'Custom Subtitle',
          lang: 'en',
          cues: parsed
        }]);
        setCurrentSubtitleTrackIndex(0);
      } else if (currentVideo.subtitleUrl) {
        // Fetch web-based subtitle
        fetch(currentVideo.subtitleUrl)
          .then(res => res.text())
          .then(text => {
            const parsed = parseSubtitles(text);
            setSubtitleTracks([{
              id: 'external',
              label: 'English CC',
              lang: 'en',
              cues: parsed
            }]);
            setCurrentSubtitleTrackIndex(0);
          })
          .catch(() => {
            setSubtitleTracks([]);
            setCurrentSubtitleTrackIndex(-1);
          });
      } else {
        setSubtitleTracks([]);
        setCurrentSubtitleTrackIndex(-1);
      }

      // Check history to resume position
      const matchingHistory = recentVideos.find(v => v.url === currentVideo.url);
      if (matchingHistory && matchingHistory.lastPosition > 3) {
        // We will trigger seeking after the player is loaded
        setTimeout(() => {
          seekTo(matchingHistory.lastPosition);
        }, 800);
      }
    }
  }, [currentPlaylistItemIndex]);

  // Sync Subtitle Track selection text
  useEffect(() => {
    const activeTrack = subtitleTracks[currentSubtitleTrackIndex];
    if (subtitlesEnabled && activeTrack && activeTrack.cues.length > 0) {
      const cue = activeTrack.cues.find(
        (c) => currentTime >= c.startTime && currentTime <= c.endTime
      );
      setActiveSubtitleText(cue ? cue.text : '');
    } else {
      setActiveSubtitleText('');
    }
  }, [currentTime, currentSubtitleTrackIndex, subtitleTracks, subtitlesEnabled]);

  // Controls Visibility management
  const resetControlsTimeout = () => {
    setIsControlsVisible(true);
    if (controlsTimeoutRef.current) {
      window.clearTimeout(controlsTimeoutRef.current);
    }
    
    // Auto hide only when playing and settings/playlist are closed
    if (isPlaying && !isSettingsOpen && !isPlaylistOpen) {
      controlsTimeoutRef.current = window.setTimeout(() => {
        setIsControlsVisible(false);
      }, 3000);
    }
  };

  useEffect(() => {
    resetControlsTimeout();
    return () => {
      if (controlsTimeoutRef.current) window.clearTimeout(controlsTimeoutRef.current);
    };
  }, [isPlaying, isSettingsOpen, isPlaylistOpen]);

  // Fullscreen Change Listener
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = !!document.fullscreenElement;
      setIsFullscreenState(isCurrentlyFullscreen);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Sync state helpers
  const togglePlay = () => {
    if (videoSource === 'local') {
      if (videoRef.current) {
        if (isPlaying) {
          videoRef.current.pause();
        } else {
          videoRef.current.play().catch(() => {});
        }
      }
    } else if (videoSource === 'youtube' && ytPlayerInstance) {
      if (isPlaying) {
        ytPlayerInstance.pauseVideo();
      } else {
        ytPlayerInstance.playVideo();
      }
    }
    setIsPlaying(!isPlaying);
  };

  const seekTo = (time: number) => {
    const cleanTime = Math.max(0, Math.min(time, duration));
    setCurrentTimeState(cleanTime);
    
    if (videoSource === 'local') {
      if (videoRef.current) {
        videoRef.current.currentTime = cleanTime;
      }
    } else if (videoSource === 'youtube' && ytPlayerInstance) {
      ytPlayerInstance.seekTo(cleanTime, true);
    }
  };

  const setVolume = (vol: number) => {
    const cleanVol = Math.max(0, Math.min(vol, 1));
    setVolumeState(cleanVol);
    localStorage.setItem('uvp_volume', cleanVol.toString());
    
    if (videoSource === 'local') {
      if (videoRef.current) {
        videoRef.current.volume = cleanVol;
      }
    } else if (videoSource === 'youtube' && ytPlayerInstance) {
      ytPlayerInstance.setVolume(cleanVol * 100);
    }

    if (isMuted && cleanVol > 0) {
      setIsMutedState(false);
      localStorage.setItem('uvp_muted', 'false');
      if (videoSource === 'local' && videoRef.current) videoRef.current.muted = false;
      if (videoSource === 'youtube' && ytPlayerInstance) ytPlayerInstance.unMute();
    }
  };

  const toggleMute = () => {
    const targetMute = !isMuted;
    setIsMutedState(targetMute);
    localStorage.setItem('uvp_muted', targetMute.toString());
    
    if (videoSource === 'local') {
      if (videoRef.current) {
        videoRef.current.muted = targetMute;
      }
    } else if (videoSource === 'youtube' && ytPlayerInstance) {
      if (targetMute) {
        ytPlayerInstance.mute();
      } else {
        ytPlayerInstance.unMute();
      }
    }
  };

  const setPlaybackRate = (rate: number) => {
    setPlaybackRateState(rate);
    if (videoSource === 'local') {
      if (videoRef.current) {
        videoRef.current.playbackRate = rate;
      }
    } else if (videoSource === 'youtube' && ytPlayerInstance) {
      ytPlayerInstance.setPlaybackRate(rate);
    }
  };

  const toggleFullscreen = () => {
    if (!playerContainerRef.current) return;
    
    if (!isFullscreen) {
      if (playerContainerRef.current.requestFullscreen) {
        playerContainerRef.current.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  const toggleTheater = () => {
    setIsTheaterMode(!isTheaterMode);
  };

  const toggleMiniPlayer = async () => {
    if (videoSource === 'local' && videoRef.current) {
      try {
        if (document.pictureInPictureElement) {
          await document.exitPictureInPicture();
          setIsMiniPlayer(false);
        } else {
          await videoRef.current.requestPictureInPicture();
          setIsMiniPlayer(true);
        }
      } catch (e) {
        console.error('Picture-in-picture failed', e);
        // Fallback to internal custom mini player
        setIsMiniPlayer(!isMiniPlayer);
      }
    } else {
      // YouTube mode or fallback
      setIsMiniPlayer(!isMiniPlayer);
    }
  };

  // Zoom Operations
  const setZoomLevel = (zoom: number) => {
    const cleanZoom = Math.max(0.5, Math.min(zoom, 4.0));
    setZoomLevelState(cleanZoom);
    showGestureNotification('zoom', `${cleanZoom}x`, 'zoom_in');
  };

  const resetZoomPan = () => {
    setZoomLevelState(1.0);
    setZoomPan({ x: 0, y: 0 });
    showGestureNotification('zoom', 'Reset', 'zoom_out_map');
  };

  const setAspectRatioOption = (ratio: AspectRatioType) => {
    setAspectRatio(ratio);
    showGestureNotification('aspect', ratio.toUpperCase(), 'aspect_ratio');
  };

  // Video Loader Helpers
  const loadVideo = (item: PlaylistItem) => {
    const index = playlist.findIndex((v) => v.id === item.id);
    if (index >= 0) {
      setCurrentPlaylistItemIndex(index);
    } else {
      // Append and switch
      setPlaylist((prev) => [...prev, item]);
      setCurrentPlaylistItemIndex(playlist.length);
    }
    setIsPlaying(true);
  };

  const loadLocalFile = (file: File) => {
    const fileUrl = URL.createObjectURL(file);
    const newItem: PlaylistItem = {
      id: `local-${Date.now()}`,
      title: file.name,
      url: fileUrl,
      type: 'local',
      file: file,
    };
    
    // Add to playlist
    setPlaylist((prev) => [...prev, newItem]);
    setCurrentPlaylistItemIndex(playlist.length);
    
    // Set video source explicitly
    setVideoSourceState('local');
    setIsPlaying(true);
  };

  const loadYouTubeUrl = (url: string): boolean => {
    let videoId = '';
    // Parse Video ID from various YT links
    // standard watch: watch?v=ID
    // short: youtu.be/ID
    // embed: embed/ID
    // shorts: shorts/ID
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);

    if (match && match[2].length === 11) {
      videoId = match[2];
    } else if (url.trim().length === 11) {
      videoId = url.trim(); // User input exact ID
    }

    if (videoId) {
      const cleanUrl = `https://www.youtube.com/watch?v=${videoId}`;
      const newItem: PlaylistItem = {
        id: videoId,
        title: `YouTube Video (${videoId})`,
        url: cleanUrl,
        type: 'youtube',
      };
      
      // If already in playlist, just play it
      const index = playlist.findIndex(item => item.id === videoId);
      if (index >= 0) {
        setCurrentPlaylistItemIndex(index);
      } else {
        setPlaylist(prev => [...prev, newItem]);
        setCurrentPlaylistItemIndex(playlist.length);
      }
      setVideoSourceState('youtube');
      setIsPlaying(true);
      return true;
    }
    return false;
  };

  const addToPlaylist = (item: PlaylistItem) => {
    setPlaylist((prev) => [...prev, item]);
  };

  const removeFromPlaylist = (id: string) => {
    if (playlist.length <= 1) return; // Prevent completely empty playlist
    setPlaylist((prev) => prev.filter((item) => item.id !== id));
    
    // Correct active playlist index
    if (currentVideo && currentVideo.id === id) {
      setCurrentPlaylistItemIndex(0);
    } else {
      const idx = playlist.findIndex(v => v.id === id);
      if (idx < currentPlaylistItemIndex) {
        setCurrentPlaylistItemIndex(prev => prev - 1);
      }
    }
  };

  const reorderPlaylist = (startIndex: number, endIndex: number) => {
    setPlaylist((prev) => {
      const list = [...prev];
      const [removed] = list.splice(startIndex, 1);
      list.splice(endIndex, 0, removed);
      
      // Correct active index if it was dragged or shifted
      if (currentPlaylistItemIndex === startIndex) {
        setCurrentPlaylistItemIndex(endIndex);
      } else {
        const activeItem = prev[currentPlaylistItemIndex];
        if (activeItem) {
          const newIdx = list.findIndex(item => item.id === activeItem.id);
          if (newIdx >= 0) {
            setCurrentPlaylistItemIndex(newIdx);
          }
        }
      }
      return list;
    });
  };

  const nextVideo = () => {
    if (playlist.length === 0) return;
    let targetIndex = currentPlaylistItemIndex + 1;
    if (targetIndex >= playlist.length) {
      targetIndex = 0; // Wrap
    }
    setCurrentPlaylistItemIndex(targetIndex);
  };

  const prevVideo = () => {
    if (playlist.length === 0) return;
    let targetIndex = currentPlaylistItemIndex - 1;
    if (targetIndex < 0) {
      targetIndex = playlist.length - 1; // Wrap
    }
    setCurrentPlaylistItemIndex(targetIndex);
  };

  // Local subtitle loader
  const loadSubtitleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (text) {
        const parsed = parseSubtitles(text);
        const newTrack: SubtitleTrack = {
          id: `custom-${Date.now()}`,
          label: file.name,
          lang: 'local',
          cues: parsed
        };
        
        setSubtitleTracks([newTrack]);
        setCurrentSubtitleTrackIndex(0);
        setSubtitlesEnabled(true);
        localStorage.setItem('uvp_captions_enabled', 'true');
        
        // Embed inside current playlist item to survive source switches
        setPlaylist(prev => prev.map((item, idx) => {
          if (idx === currentPlaylistItemIndex) {
            return {
              ...item,
              subtitleContent: text
            };
          }
          return item;
        }));
      }
    };
    reader.readAsText(file);
  };

  // Gesture overlays
  const showGestureNotification = (type: GestureNotification['type'], value: string, icon: string) => {
    if (notificationTimeoutRef.current) {
      window.clearTimeout(notificationTimeoutRef.current);
    }
    setGestureNotification({ type, value, icon });
    notificationTimeoutRef.current = window.setTimeout(() => {
      setGestureNotification(null);
    }, 1000);
  };

  // Keyboard Seeking or manual seek trigger updates
  const setCurrentTime = (time: number) => {
    setCurrentTimeState(time);
  };

  // Update Theme Option
  const setThemeMode = (mode: ThemeMode) => {
    setThemeModeState(mode);
    localStorage.setItem('uvp_theme', mode);
  };

  // Update Subtitle Preference Styling
  const setSubtitleStyles = (newStyles: Partial<SubtitleStyles>) => {
    setSubtitleStylesState(prev => {
      const updated = { ...prev, ...newStyles };
      localStorage.setItem('uvp_sub_styles', JSON.stringify(updated));
      return updated;
    });
  };

  // Periodically update history when playing
  useEffect(() => {
    if (!currentVideo || currentTime < 1 || duration === 0) return;
    
    const timer = setTimeout(() => {
      setRecentVideos(prev => {
        const filtered = prev.filter(v => v.url !== currentVideo.url);
        const updatedItem: HistoryItem = {
          id: currentVideo.id,
          title: currentVideo.title,
          url: currentVideo.url,
          type: currentVideo.type,
          lastPosition: currentTime,
          duration,
          timestamp: Date.now()
        };
        return [updatedItem, ...filtered].slice(0, 10); // keep 10 items
      });
    }, 2000);

    return () => clearTimeout(timer);
  }, [currentTime, duration, currentVideo]);

  const clearHistory = () => {
    setRecentVideos([]);
    localStorage.removeItem('uvp_history');
  };

  // Helper setVideoSource (when clicking tabs)
  const setVideoSource = (type: VideoSourceType) => {
    // Find first playlist item of this type
    const index = playlist.findIndex((v) => v.type === type);
    if (index >= 0) {
      setCurrentPlaylistItemIndex(index);
    } else {
      setVideoSourceState(type);
    }
  };

  // HTML5 native PiP event listener sync
  useEffect(() => {
    const handleEnterPiP = () => setIsMiniPlayer(true);
    const handleLeavePiP = () => setIsMiniPlayer(false);
    const localVideo = videoRef.current;
    
    if (localVideo) {
      localVideo.addEventListener('enterpictureinpicture', handleEnterPiP);
      localVideo.addEventListener('leavepictureinpicture', handleLeavePiP);
    }

    return () => {
      if (localVideo) {
        localVideo.removeEventListener('enterpictureinpicture', handleEnterPiP);
        localVideo.removeEventListener('leavepictureinpicture', handleLeavePiP);
      }
    };
  }, [videoRef.current]);

  return (
    <VideoPlayerContext.Provider value={{
      playerContainerRef,
      videoRef,
      ambientVideoRef,
      youtubeContainerRef,
      
      playlist,
      currentPlaylistItemIndex,
      currentVideo,
      recentVideos,
      videoSource,
      setVideoSource,
      loadVideo,
      loadLocalFile,
      loadYouTubeUrl,
      addToPlaylist,
      removeFromPlaylist,
      reorderPlaylist,
      nextVideo,
      prevVideo,
      clearHistory,

      isPlaying,
      setIsPlaying,
      togglePlay,
      currentTime,
      setCurrentTime,
      seekTo,
      duration,
      setDuration,
      bufferedRanges,
      setBufferedRanges,
      volume,
      setVolume,
      isMuted,
      setIsMuted: setIsMutedState,
      toggleMute,
      playbackRate,
      setPlaybackRate,
      loopMode,
      setLoopMode,
      isBuffering,
      setIsBuffering,
      qualities,
      currentQuality,
      setCurrentQuality,
      audioTracks,
      currentAudioTrack,
      setCurrentAudioTrack,

      themeMode,
      setThemeMode,
      isControlsVisible,
      setIsControlsVisible,
      isFullscreen,
      setIsFullscreen: setIsFullscreenState,
      toggleFullscreen,
      isTheaterMode,
      setIsTheaterMode,
      toggleTheater,
      isMiniPlayer,
      setIsMiniPlayer,
      toggleMiniPlayer,
      isPlaylistOpen,
      setIsPlaylistOpen,
      isSettingsOpen,
      setIsSettingsOpen,

      aspectRatio,
      setAspectRatio: setAspectRatioOption,
      zoomLevel,
      setZoomLevel,
      zoomPan,
      setZoomPan,
      resetZoomPan,

      subtitlesEnabled,
      setSubtitlesEnabled: (enabled) => {
        setSubtitlesEnabled(enabled);
        localStorage.setItem('uvp_captions_enabled', enabled ? 'true' : 'false');
      },
      subtitleTracks,
      currentSubtitleTrackIndex,
      setCurrentSubtitleTrackIndex,
      subtitleStyles,
      setSubtitleStyles,
      loadSubtitleFile,
      activeSubtitleText,

      brightness,
      setBrightness: (b) => {
        setBrightness(b);
        showGestureNotification('brightness', `${b}%`, b > 50 ? 'brightness_high' : b > 20 ? 'brightness_medium' : 'brightness_low');
      },

      gestureNotification,
      showGestureNotification,

      ytPlayerInstance,
      setYtPlayerInstance,
    }}>
      {children}
    </VideoPlayerContext.Provider>
  );
};

export const useVideoPlayer = () => {
  const context = useContext(VideoPlayerContext);
  if (context === undefined) {
    throw new Error('useVideoPlayer must be used within a VideoPlayerProvider');
  }
  return context;
};
