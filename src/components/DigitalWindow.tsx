import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, Reorder, useMotionValue, useTransform, animate } from 'motion/react';
import { Maximize, Minimize2, Edit3, Moon, Sun, Plus, X, Bold, Italic, Underline as UnderlineIcon, Strikethrough, Heading1, Heading2, Heading3, Type, List, ListOrdered, Quote, Undo, Redo, Settings, Search, Download, Trash2, Check, Eye, EyeOff, Clock, Minus, Eraser, Info, Copy, Clipboard, Volume2, VolumeX, ArrowUpDown, ArrowLeft, Share2, FileText } from 'lucide-react';
import { useEditor, EditorContent } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Underline from '@tiptap/extension-underline';
import { playKeySound, playTypewriterBell } from '../utils/keyboardAudio';
import { PWAInstallButton } from './PWAInstallButton';
import { SortableNoteItem } from './SortableNoteItem';

type Note = {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
};

const formatClockTime = (date: Date) => {
  const hoursNum = date.getHours();
  const ampm = hoursNum >= 12 ? 'PM' : 'AM';
  const hours12 = hoursNum % 12 || 12;
  const hoursStr = String(hours12).padStart(2, '0');
  const minutesStr = String(date.getMinutes()).padStart(2, '0');
  const secondsStr = String(date.getSeconds()).padStart(2, '0');
  const dayStr = date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
  
  return {
    hoursStr,
    minutesStr,
    secondsStr,
    ampm,
    dayStr,
    dateStr
  };
};

const formatNoteDate = (timestamp: number): string => {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfNoteDay = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diffDays = Math.round((startOfToday - startOfNoteDay) / 86400000);

  if (diffDays === 0) {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toUpperCase();
  }
  if (diffDays === 1) {
    return 'YESTERDAY';
  }
  if (diffDays > 1 && diffDays < 7) {
    return date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  }
  if (date.getFullYear() === now.getFullYear()) {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
};

export type ThemeVariant = {
  bg: string;
  sidebarBg: string;
  text: string;
  activeNoteBg: string;
  activeNoteText: string;
  cardBg: string;
  cardText: string;
};

export type AppTheme = {
  id: string;
  name: string;
  light: ThemeVariant;
  dark: ThemeVariant;
};

const APP_THEMES: AppTheme[] = [
  {
    id: 'default',
    name: 'Standard',
    light: {
      bg: '#F5F5F7',
      sidebarBg: '#EFECE3',
      text: '#111111',
      cardBg: '#FFFFFF',
      cardText: '#111111',
      activeNoteBg: '#D4D4D8',
      activeNoteText: '#111111'
    },
    dark: {
      bg: '#0F0F11',
      sidebarBg: '#1A1A1E',
      text: '#F5F5F7',
      cardBg: '#1F1F24',
      cardText: '#F5F5F7',
      activeNoteBg: '#2D2D33',
      activeNoteText: '#F5F5F7'
    }
  },
  {
    id: 'funky',
    name: 'Vintage Funky',
    light: {
      bg: '#F2EDDE',
      sidebarBg: '#EADECE',
      text: '#372517',
      cardBg: '#FFFFFF',
      cardText: '#372517',
      activeNoteBg: '#FFDE4D',
      activeNoteText: '#000000'
    },
    dark: {
      bg: '#1e1f29',
      sidebarBg: '#14151f',
      text: '#f8f8f2',
      cardBg: '#282a36',
      cardText: '#f8f8f2',
      activeNoteBg: '#4C2A3D',
      activeNoteText: '#f8f8f2'
    }
  },
  {
    id: 'cyber',
    name: 'Cyber Retro',
    light: {
      bg: '#E0F7FA',
      sidebarBg: '#B2EBF2',
      text: '#006064',
      cardBg: '#FFFFFF',
      cardText: '#006064',
      activeNoteBg: '#FF4081',
      activeNoteText: '#FFFFFF'
    },
    dark: {
      bg: '#0D0E15',
      sidebarBg: '#151726',
      text: '#00FF9C',
      cardBg: '#1E2235',
      cardText: '#00E5FF',
      activeNoteBg: '#440F2D',
      activeNoteText: '#00FF9C'
    }
  },
  {
    id: 'forest',
    name: 'Forest Moss',
    light: {
      bg: '#E8EFE9',
      sidebarBg: '#D1E0D4',
      text: '#1E2B22',
      cardBg: '#FAF7F2',
      cardText: '#1E2B22',
      activeNoteBg: '#A3BFA8',
      activeNoteText: '#1E2B22'
    },
    dark: {
      bg: '#0F1511',
      sidebarBg: '#151C17',
      text: '#E2ECE9',
      cardBg: '#1D2721',
      cardText: '#E2ECE9',
      activeNoteBg: '#23382B',
      activeNoteText: '#E2ECE9'
    }
  },
  {
    id: 'velvet',
    name: 'Royal Velvet',
    light: {
      bg: '#F3E5F5',
      sidebarBg: '#E1BEE7',
      text: '#4A148C',
      cardBg: '#FFFFFF',
      cardText: '#4A148C',
      activeNoteBg: '#D500F9',
      activeNoteText: '#FFFFFF'
    },
    dark: {
      bg: '#0F091D',
      sidebarBg: '#19112E',
      text: '#E1D9F5',
      cardBg: '#231842',
      cardText: '#F1E6FF',
      activeNoteBg: '#2E184A',
      activeNoteText: '#F1E6FF'
    }
  }
];



export default function DigitalWindow() {
  const user = null;

  const [notesList, setNotesList] = useState<Note[]>(() => {
    const saved = localStorage.getItem('digital_window_all_notes');
    if (saved !== null) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          // Real-time migration to remove duplicate 'welcome.' heading and inject open source/webnotes branding
          return parsed.map((note: Note) => {
            let updatedNote = { ...note };
            if (updatedNote.title.toLowerCase() === 'welcome' || updatedNote.title === 'WebNotes') {
              if (updatedNote.content.startsWith('<h2>welcome.</h2>')) {
                updatedNote.content = updatedNote.content.replace('<h2>welcome.</h2>', '');
              }
              updatedNote.title = 'WebNotes';
              if (updatedNote.content.includes('beautiful open source') || updatedNote.content.includes('Welcome to <strong>WebNotes</strong>') || !updatedNote.content.includes('An open source')) {
                updatedNote.content = '<p>An open source, distraction-free environment designed to catch your thoughts, assemble your ideas, or simply write to the void.</p><p>Everything you compose here remains entirely local to your device—no cloud, no trackers, and no noise. Just you and the blinking cursor.</p><p><em>Where do we begin?</em></p>';
              }
            }
            return updatedNote;
          });
        }
      } catch (e) {
        // Fallback gracefully without throwing terminal logging errors
      }
    }
    
    const oldNotes = localStorage.getItem('digital_window_notes');
    if (oldNotes) {
      return [{ id: '1', title: '', content: oldNotes, updatedAt: Date.now() }];
    }
    return [{ 
      id: Date.now().toString(), 
      title: 'WebNotes', 
      content: '<p>An open source, distraction-free environment designed to catch your thoughts, assemble your ideas, or simply write to the void.</p><p>Everything you compose here remains entirely local to your device—no cloud, no trackers, and no noise. Just you and the blinking cursor.</p><p><em>Where do we begin?</em></p>', 
      updatedAt: Date.now() 
    }];
  });
  
  const [activeNoteId, setActiveNoteId] = useState<string>(() => notesList[0]?.id || '');
  const [activeScreen, setActiveScreen] = useState<'list' | 'editor'>('list');
  const activeNote = notesList.find(n => n.id === activeNoteId) || notesList[0] || {
    id: 'placeholder',
    title: '',
    content: '',
    updatedAt: Date.now()
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [isRearranging, setIsRearranging] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'display' | 'themes' | 'sound' | 'cloud'>('display');
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' ? window.innerWidth < 640 : false);
  const [isTouchDevice, setIsTouchDevice] = useState(() => typeof window !== 'undefined' ? window.matchMedia('(pointer: coarse)').matches : false);
  const [viewportWidth, setViewportWidth] = useState(() => typeof window !== 'undefined' ? window.innerWidth : 375);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const [isSwipingBack, setIsSwipingBack] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isSwipingExport, setIsSwipingExport] = useState(false);
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);

  const editorX = useMotionValue(activeScreen === 'editor' ? 0 : viewportWidth);
  const listX = useTransform(editorX, [0, Math.max(1, viewportWidth)], [-Math.min(72, viewportWidth * 0.18), 0]);
  const isSwipingRef = React.useRef(false);

  const exportDrawerWidth = Math.min(360, Math.round(viewportWidth * 0.86));
  const exportX = useMotionValue(exportDrawerWidth);
  const exportBackdropOpacity = useTransform(exportX, [0, Math.max(1, exportDrawerWidth)], [1, 0]);
  const isSwipingExportRef = React.useRef(false);

  useEffect(() => {
    if (activeScreen !== 'list') {
      setIsRearranging(false);
      setIsSettingsExpanded(false);
    }
    if (activeScreen !== 'editor') {
      setIsExportOpen(false);
    }
  }, [activeScreen]);

  useEffect(() => {
    if (notesList.length <= 1 && isRearranging) {
      setIsRearranging(false);
    }
  }, [notesList.length, isRearranging]);

  useEffect(() => {
    const checkViewport = () => {
      setViewportWidth(window.innerWidth);
      setIsMobile(window.innerWidth < 640);
      setIsTouchDevice(window.matchMedia('(pointer: coarse)').matches);
    };
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  useEffect(() => {
    if (isSwipingRef.current) return;
    const targetX = activeScreen === 'editor' ? 0 : viewportWidth;
    const controls = animate(editorX, targetX, {
      type: 'spring',
      stiffness: 420,
      damping: 40,
      mass: 0.85,
    });
    return () => controls.stop();
  }, [activeScreen, viewportWidth]);

  useEffect(() => {
    if (isSwipingExportRef.current) return;
    const targetX = isExportOpen ? 0 : exportDrawerWidth;
    const controls = animate(exportX, targetX, {
      type: 'spring',
      stiffness: 420,
      damping: 40,
      mass: 0.85,
    });
    return () => controls.stop();
  }, [isExportOpen, exportDrawerWidth]);

  useEffect(() => {
    if (!exportFeedback) return;
    const timer = setTimeout(() => setExportFeedback(null), 2200);
    return () => clearTimeout(timer);
  }, [exportFeedback]);

  useEffect(() => {
    const updateViewport = () => {
      const vv = window.visualViewport;
      if (vv) {
        document.documentElement.style.setProperty('--app-height', `${vv.height}px`);
        setIsKeyboardOpen(window.innerWidth < 640 && vv.height < window.innerHeight * 0.78);
      } else {
        document.documentElement.style.setProperty('--app-height', `${window.innerHeight}px`);
      }
    };
    const resetWindowScroll = () => {
      if (window.scrollX !== 0 || window.scrollY !== 0) {
        window.scrollTo(0, 0);
      }
    };
    updateViewport();
    window.visualViewport?.addEventListener('resize', updateViewport);
    window.visualViewport?.addEventListener('scroll', updateViewport);
    window.addEventListener('resize', updateViewport);
    window.addEventListener('scroll', resetWindowScroll, { passive: true });
    return () => {
      window.visualViewport?.removeEventListener('resize', updateViewport);
      window.visualViewport?.removeEventListener('scroll', updateViewport);
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('scroll', resetWindowScroll);
    };
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);
  
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('digital_window_theme') === 'dark');

  const [selectedThemeId, setSelectedThemeId] = useState<string>(() => {
    return localStorage.getItem('digital_window_theme_id') || 'default';
  });

  const activeTheme = APP_THEMES.find(t => t.id === selectedThemeId) || APP_THEMES[0];
  const themeModeSettings = isDarkMode ? activeTheme.dark : activeTheme.light;

  const [time, setTime] = useState(new Date());

  const [showClock, setShowClock] = useState(() => {
    const saved = localStorage.getItem('digital_window_show_clock');
    return saved !== 'false';
  });

  const [showStatusBar, setShowStatusBar] = useState(() => {
    const saved = localStorage.getItem('digital_window_show_status');
    return saved !== 'false';
  });

  const [fontPreference, setFontPreference] = useState<string>(() => {
    const saved = localStorage.getItem('digital_window_font');
    if (saved && ['sans', 'mono', 'serif'].includes(saved)) return saved;
    return 'sans';
  });

  const [confirmClearActive, setConfirmClearActive] = useState(false);

  useEffect(() => {
    if (confirmClearActive) {
      const timeout = setTimeout(() => {
        setConfirmClearActive(false);
      }, 3000);
      return () => clearTimeout(timeout);
    }
  }, [confirmClearActive]);

  // Synchronize HTML/Body Background color and Theme Color Meta tag dynamically for native safe areas (notches/devices status bars)
  useEffect(() => {
    let activeBg = themeModeSettings.bg;

    // Set fallback body/html styles to prevent screen flash or mismatched native bouncing borders
    document.documentElement.style.backgroundColor = activeBg;
    document.body.style.backgroundColor = activeBg;

    // Synchronize webapp theme-color meta tag for dynamic chrome integration on iOS/Android
    let metaTag = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement;
    if (!metaTag) {
      metaTag = document.createElement('meta');
      metaTag.name = 'theme-color';
      document.getElementsByTagName('head')[0].appendChild(metaTag);
    }
    metaTag.content = activeBg;
  }, [isDarkMode, themeModeSettings.bg]);

  const [keySoundsEnabled, setKeySoundsEnabled] = useState(() => {
    const saved = localStorage.getItem('digital_window_key_sounds');
    return saved !== 'false';
  });

  const [keySoundProfile, setKeySoundProfile] = useState<'thocky' | 'mechanical'>(() => {
    const saved = localStorage.getItem('digital_window_key_sound_profile');
    return (saved || 'thocky') as 'thocky' | 'mechanical';
  });

  const [keySoundVolume, setKeySoundVolume] = useState<number>(() => {
    const saved = localStorage.getItem('digital_window_key_sound_volume');
    return saved !== null ? Number(saved) : 0.7;
  });

  const [bellSoundEnabled, setBellSoundEnabled] = useState(() => {
    const saved = localStorage.getItem('digital_window_bell_sound_enabled');
    return saved !== 'false';
  });

  const [showGridBg, setShowGridBg] = useState(() => {
    const saved = localStorage.getItem('digital_window_show_grid_bg');
    return saved !== 'false';
  });

  useEffect(() => {
    localStorage.setItem('digital_window_key_sounds', String(keySoundsEnabled));
    keySoundsEnabledRef.current = keySoundsEnabled;
  }, [keySoundsEnabled]);

  useEffect(() => {
    localStorage.setItem('digital_window_key_sound_profile', keySoundProfile);
    keySoundProfileRef.current = keySoundProfile;
  }, [keySoundProfile]);

  useEffect(() => {
    localStorage.setItem('digital_window_key_sound_volume', String(keySoundVolume));
    keySoundVolumeRef.current = keySoundVolume;
  }, [keySoundVolume]);

  useEffect(() => {
    localStorage.setItem('digital_window_bell_sound_enabled', String(bellSoundEnabled));
    bellSoundEnabledRef.current = bellSoundEnabled;
  }, [bellSoundEnabled]);

  useEffect(() => {
    localStorage.setItem('digital_window_show_grid_bg', String(showGridBg));
    showGridBgRef.current = showGridBg;
  }, [showGridBg]);

  const keySoundsEnabledRef = React.useRef(keySoundsEnabled);
  const keySoundProfileRef = React.useRef(keySoundProfile);
  const keySoundVolumeRef = React.useRef(keySoundVolume);
  const bellSoundEnabledRef = React.useRef(bellSoundEnabled);
  const showGridBgRef = React.useRef(showGridBg);

  const activeNoteIdRef = React.useRef(activeNoteId);
  const activeNoteRef = React.useRef(activeNote);

  useEffect(() => {
    activeNoteIdRef.current = activeNoteId;
    activeNoteRef.current = activeNote;
  }, [activeNoteId, activeNote]);

  const playClick = (key: string = 'Space') => {
    if (keySoundsEnabledRef.current) {
      playKeySound(key, keySoundProfileRef.current, keySoundVolumeRef.current);
      if (key === 'Enter' && bellSoundEnabledRef.current) {
        playTypewriterBell(keySoundVolumeRef.current);
      }
    }
  };

  const [focusMode, setFocusMode] = useState(() => {
    return localStorage.getItem('digital_window_focus') === 'true';
  });

  const [isSettingsExpanded, setIsSettingsExpanded] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; visible: boolean } | null>(null);
  const [noteToDelete, setNoteToDelete] = useState<string | null>(null);
  const contextMenuRef = React.useRef<HTMLDivElement>(null);

  const editorRelativeContainerRef = React.useRef<HTMLDivElement | null>(null);

  const getStats = () => {
    if (!activeNote || !activeNote.content) return { words: 0, chars: 0 };
    const rawText = activeNote.content.replace(/<[^>]+>/g, ' ').trim();
    const chars = rawText.length;
    const words = rawText ? rawText.split(/\s+/).filter(Boolean).length : 0;
    return { words, chars };
  };

  const getSelectionStats = () => {
    if (!editor || editor.isDestroyed) return { words: 0, chars: 0, hasSelection: false };
    const { from, to } = editor.state.selection;
    if (from === to) return { words: 0, chars: 0, hasSelection: false };
    const selectedText = editor.state.doc.textBetween(from, to, ' ');
    const chars = selectedText.length;
    const words = selectedText.trim() ? selectedText.trim().split(/\s+/).filter(Boolean).length : 0;
    return { words, chars, hasSelection: chars > 0 };
  };

  const transformSelectedText = (mode: 'upper' | 'lower' | 'title' | 'sentence') => {
    if (!editor || editor.isDestroyed) return;
    const { from, to } = editor.state.selection;
    if (from === to) return;
    const selectedText = editor.state.doc.textBetween(from, to, ' ');
    let result = selectedText;
    if (mode === 'upper') {
      result = selectedText.toUpperCase();
    } else if (mode === 'lower') {
      result = selectedText.toLowerCase();
    } else if (mode === 'title') {
      result = selectedText.replace(/\b\w/g, c => c.toUpperCase());
    } else if (mode === 'sentence') {
      if (selectedText.length > 0) {
        result = selectedText.charAt(0).toUpperCase() + selectedText.slice(1).toLowerCase();
      }
    }
    editor.chain().focus().insertContent(result).run();
    setContextMenu(null);
  };

  const insertTimestamp = () => {
    if (!editor || editor.isDestroyed) return;
    const rawDate = new Date();
    const year = rawDate.getFullYear();
    const month = String(rawDate.getMonth() + 1).padStart(2, '0');
    const day = String(rawDate.getDate()).padStart(2, '0');
    const hours = String(rawDate.getHours()).padStart(2, '0');
    const minutes = String(rawDate.getMinutes()).padStart(2, '0');
    const timestamp = `[${year}-${month}-${day} ${hours}:${minutes}] `;
    
    editor.chain().focus().insertContent(timestamp).run();
    setContextMenu(null);
  };

  const insertHorizontalLine = () => {
    if (!editor || editor.isDestroyed) return;
    editor.chain().focus().setHorizontalRule().run();
    setContextMenu(null);
  };

  const toggleBlockquote = () => {
    if (!editor || editor.isDestroyed) return;
    editor.chain().focus().toggleBlockquote().run();
    setContextMenu(null);
  };

  const clearFormatting = () => {
    if (!editor || editor.isDestroyed) return;
    editor.chain().focus().clearNodes().unsetAllMarks().run();
    setContextMenu(null);
  };

  const removeAllTimestampsInNote = () => {
    if (!editor || editor.isDestroyed) return;
    const currentHtml = editor.getHTML();
    const cleanedHtml = currentHtml.replace(/\[\d{4}-\d{2}-\d{2} \d{2}:\d{2}\]\s?/g, '');
    editor.commands.setContent(cleanedHtml);
    setContextMenu(null);
  };

  const removeAllHorizontalLinesInNote = () => {
    if (!editor || editor.isDestroyed) return;
    const currentHtml = editor.getHTML();
    const cleanedHtml = currentHtml.replace(/<hr\s*\/?>/g, '');
    editor.commands.setContent(cleanedHtml);
    setContextMenu(null);
  };

  const deleteCurrentBlockOrSelection = () => {
    if (!editor || editor.isDestroyed) return;
    const { from, to } = editor.state.selection;
    if (from === to) {
      editor.chain().focus().selectParentNode().deleteSelection().run();
    } else {
      editor.chain().focus().deleteSelection().run();
    }
    setContextMenu(null);
  };

  const clearActiveNoteContent = () => {
    if (!editor || editor.isDestroyed) return;
    editor.commands.setContent('');
    setConfirmClearActive(false);
    setContextMenu(null);
  };

  const getNotePreviewText = (htmlContent: string) => {
    if (!htmlContent) return '...';
    // Replace closing block tags with spaces to avoid word merging
    let text = htmlContent.replace(/<\/(p|h1|h2|h3|h4|h5|h6|div|li|pre|blockquote|ol|ul)>/g, ' ');
    // Remove all remaining HTML tags
    text = text.replace(/<[^>]+>/g, '');
    // Replace HTML entity spaces
    text = text.replace(/&nbsp;/g, ' ');
    // Collapse whitespace characters (spaces, newlines, etc.) to a single space
    text = text.replace(/\s+/g, ' ').trim();
    return text || '...';
  };

  const convertHtmlToPlaintext = (html: string) => {
    if (!html) return '';
    let text = html;
    // Replace breaks with newlines
    text = text.replace(/<br\s*\/?>/gi, '\n');
    // Replace paragraph/list/block elements with newlines
    text = text.replace(/<\/p>/gi, '\n\n');
    text = text.replace(/<\/div>/gi, '\n');
    text = text.replace(/<\/h[1-6]>/gi, '\n\n');
    text = text.replace(/<li[^>]*>/gi, '• ');
    text = text.replace(/<\/li>/gi, '\n');
    text = text.replace(/<\/blockquote>/gi, '\n\n');
    // Remove all remaining HTML tags
    text = text.replace(/<[^>]+>/g, '');
    // Replace HTML entity spaces and references
    text = text.replace(/&nbsp;/g, ' ')
               .replace(/&lt;/g, '<')
               .replace(/&gt;/g, '>')
               .replace(/&amp;/g, '&')
               .replace(/&quot;/g, '"')
               .replace(/&#39;/g, "'");
    
    return text.trim();
  };

  const convertHtmlToMarkdown = (html: string, rawTitle: string) => {
    if (!html) return rawTitle ? `# ${rawTitle}` : '';
    let md = html;
    md = md.replace(/<hr\s*\/?>/gi, '\n\n---\n\n');
    md = md.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '# $1\n\n');
    md = md.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '## $1\n\n');
    md = md.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '### $1\n\n');
    md = md.replace(/<(strong|b)[^>]*>([\s\S]*?)<\/\1>/gi, '**$2**');
    md = md.replace(/<(em|i)[^>]*>([\s\S]*?)<\/\1>/gi, '*$2*');
    md = md.replace(/<(s|del|strike)[^>]*>([\s\S]*?)<\/\1>/gi, '~~$2~~');
    md = md.replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, inner) => {
      const cleaned = inner.replace(/<\/?p[^>]*>/gi, '\n').trim();
      return cleaned
        .split('\n')
        .map((line: string) => `> ${line.trim()}`)
        .join('\n') + '\n\n';
    });
    md = md.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '- $1\n');
    md = md.replace(/<\/(ul|ol)>/gi, '\n');
    md = md.replace(/<br\s*\/?>/gi, '\n');
    md = md.replace(/<\/p>/gi, '\n\n');
    md = md.replace(/<\/div>/gi, '\n');
    md = md.replace(/<[^>]+>/g, '');
    md = md.replace(/&nbsp;/g, ' ')
           .replace(/&lt;/g, '<')
           .replace(/&gt;/g, '>')
           .replace(/&amp;/g, '&')
           .replace(/&quot;/g, '"')
           .replace(/&#39;/g, "'");
    const bodyMd = md.replace(/\n{3,}/g, '\n\n').trim();
    if (rawTitle) {
      return bodyMd ? `# ${rawTitle}\n\n${bodyMd}` : `# ${rawTitle}`;
    }
    return bodyMd;
  };

  const getNoteExportPayload = () => {
    const rawTitle = activeNote?.title?.trim() || '';
    const title = rawTitle || 'UNTITLED';
    const safeFilename = (rawTitle || 'note')
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '_')
      .replace(/^_+|_+$/g, '') || 'note';
    const bodyText = convertHtmlToPlaintext(activeNote?.content || '');
    const plainText = bodyText
      ? (rawTitle ? `${rawTitle}\n\n${bodyText}` : bodyText)
      : title;
    const markdownText = convertHtmlToMarkdown(activeNote?.content || '', rawTitle);
    return { title, rawTitle, safeFilename, plainText, markdownText };
  };

  const copyTextWithFallback = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback to textarea execCommand below
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      textarea.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  };

  const triggerMobileFriendlyDownload = async (content: string, filename: string, mimeType: string, shareTitle: string) => {
    const isIOSDevice =
      /iphone|ipad|ipod/i.test(window.navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isStandalonePWA =
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true ||
      window.matchMedia('(display-mode: standalone)').matches;

    // On iOS standalone Home Screen PWAs (e.g. iPhone 7), <a download> on blob URLs is often ignored.
    // Using the native Web Share Sheet with a real File opens "Save to Files" / AirDrop reliably.
    if (isIOSDevice && isStandalonePWA && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        const file = new File([content], filename, { type: mimeType });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({ title: shareTitle, files: [file] });
          setExportFeedback('SAVED / SHARED!');
          return;
        }
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
      }
    }

    const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.rel = 'noopener noreferrer';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      if (link.parentNode) {
        link.parentNode.removeChild(link);
      }
    }, 150);
    // Delay blob revocation so mobile Safari / Chrome have time to read the file
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 60000);
    setExportFeedback(`SAVED ${filename.split('.').pop()?.toUpperCase() || 'FILE'}!`);
  };

  const handleShareNote = async (format: 'txt' | 'md' = 'txt') => {
    if (!activeNote) return;
    const { title, safeFilename, plainText, markdownText } = getNoteExportPayload();
    const content = format === 'md' ? markdownText : plainText;
    const ext = format === 'md' ? 'md' : 'txt';
    const mimeType = format === 'md' ? 'text/markdown' : 'text/plain';
    const filename = `${safeFilename}.${ext}`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        const file = new File([content], filename, { type: mimeType });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ title, files: [file] });
          setExportFeedback('SHARED!');
          return;
        }
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
      }

      try {
        await navigator.share({ title, text: content });
        setExportFeedback('SHARED!');
        return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
      }
    }

    await triggerMobileFriendlyDownload(content, filename, mimeType, title);
  };

  const handleDownloadNote = async (format: 'txt' | 'md' = 'txt') => {
    if (!activeNote) return;
    const { title, safeFilename, plainText, markdownText } = getNoteExportPayload();
    const content = format === 'md' ? markdownText : plainText;
    const ext = format === 'md' ? 'md' : 'txt';
    const mimeType = format === 'md' ? 'text/markdown' : 'text/plain';
    await triggerMobileFriendlyDownload(content, `${safeFilename}.${ext}`, mimeType, title);
  };

  const handleCopyExportText = async () => {
    if (!activeNote) return;
    const { plainText } = getNoteExportPayload();
    const copied = await copyTextWithFallback(plainText);
    setExportFeedback(copied ? 'COPIED TO CLIPBOARD!' : 'COPY UNAVAILABLE');
  };

  const exportNoteAsTxt = () => {
    if (!activeNote) return;
    if (isMobile || isTouchDevice) {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setIsExportOpen(true);
      return;
    }
    void handleDownloadNote('txt');
  };

  const { words, chars } = getStats();

  const filteredNotes = notesList.filter(note => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    const titleMatch = (note.title || 'UNTITLED').toLowerCase().includes(query);
    const contentText = getNotePreviewText(note.content).toLowerCase();
    const contentMatch = contentText.includes(query);
    return titleMatch || contentMatch;
  });

  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const swipeTouchRef = React.useRef<{
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    lockedAxis: 'x' | 'y' | null;
    ignored: boolean;
    mode: 'back' | 'open-export' | 'close-export';
    velocity: number;
  } | null>(null);

  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({}),
      Underline.configure({}),
      Placeholder.configure({
        placeholder: 'dump your thoughts here...',
      }),
    ],
    content: activeNote.content,
    onCreate: ({ editor }) => {
      setCanUndo(editor.can().undo());
      setCanRedo(editor.can().redo());
    },
    onTransaction: ({ editor }) => {
      setCanUndo(editor.can().undo());
      setCanRedo(editor.can().redo());
    },
    onUpdate: ({ editor }) => {
      updateActiveNote({ content: editor.getHTML() });
    },
    editorProps: {
      attributes: {
        class: `tiptap w-full min-h-[50vh] bg-transparent border-0 px-4 sm:px-12 md:px-20 lg:px-32 xl:px-48 pb-20 text-lg sm:text-2xl md:text-3xl font-mono leading-relaxed placeholder:opacity-30 focus:ring-0 focus:outline-none z-10 relative overflow-hidden text-inherit`,
        spellcheck: "true",
      },
      handleDOMEvents: {
        keydown: (view, event) => {
          playClick(event.key);
          return false;
        }
      }
    },
  }, [activeNoteId]);

  // Automatically clean up untitled or unfilled notes that are not active anymore
  useEffect(() => {
    const hasEmptyInactive = notesList.some(note => 
      note.id !== activeNoteId && 
      !note.title.trim() && 
      (!note.content || getNotePreviewText(note.content) === '...' || !getNotePreviewText(note.content).trim())
    );

    if (hasEmptyInactive) {
      setNotesList(prev => prev.filter(note => 
        note.id === activeNoteId || 
        note.title.trim() || 
        (note.content && getNotePreviewText(note.content) !== '...' && getNotePreviewText(note.content).trim())
      ));
    }
  }, [activeNoteId]);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem('digital_window_all_notes', JSON.stringify(notesList));
  }, [notesList]);

  useEffect(() => {
    localStorage.setItem('digital_window_theme', isDarkMode ? 'dark' : 'light');
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem('digital_window_theme_id', selectedThemeId);
  }, [selectedThemeId]);

  useEffect(() => {
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', themeModeSettings.bg);
    }
    const iosStatusBarMeta = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (iosStatusBarMeta) {
      iosStatusBarMeta.setAttribute('content', isDarkMode ? 'black-translucent' : 'default');
    }
    document.documentElement.style.backgroundColor = themeModeSettings.bg;
    document.documentElement.style.colorScheme = isDarkMode ? 'dark' : 'light';
    document.body.style.backgroundColor = themeModeSettings.bg;
  }, [themeModeSettings.bg, isDarkMode]);

  useEffect(() => {
    localStorage.setItem('digital_window_show_clock', String(showClock));
  }, [showClock]);

  useEffect(() => {
    localStorage.setItem('digital_window_show_status', String(showStatusBar));
  }, [showStatusBar]);

  useEffect(() => {
    localStorage.setItem('digital_window_font', fontPreference);
  }, [fontPreference]);

  useEffect(() => {
    localStorage.setItem('digital_window_focus', String(focusMode));
  }, [focusMode]);

  const toggleFullscreen = () => {
    const isIOSDevice =
      /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase()) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    if (!isIOSDevice && document.fullscreenEnabled && document.documentElement.requestFullscreen) {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {
          setFocusMode(prev => !prev);
        });
      } else if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    } else {
      // On iPhone / iOS Safari & standalone web app, toggle distraction-free fullscreen mode
      setFocusMode(prev => !prev);
    }
  };

  const openNote = React.useCallback((id: string) => {
    setActiveNoteId(id);
    setIsRearranging(false);
    setIsSettingsExpanded(false);
    setActiveScreen('editor');
  }, []);

  const createNewNote = React.useCallback(() => {
    const newNote = { id: Date.now().toString(), title: '', content: '', updatedAt: Date.now() };
    setNotesList(prev => [newNote, ...prev]);
    setActiveNoteId(newNote.id);
    setIsRearranging(false);
    setIsSettingsExpanded(false);
    setActiveScreen('editor');
  }, []);

  const goBackToList = React.useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    const currentId = activeNoteIdRef.current;
    setNotesList(prev => {
      const current = prev.find(n => n.id === currentId);
      const isCurrentEmpty = current &&
        !current.title.trim() &&
        (!current.content || getNotePreviewText(current.content) === '...' || !getNotePreviewText(current.content).trim());
      if (isCurrentEmpty) {
        const filtered = prev.filter(n => n.id !== currentId);
        if (filtered.length > 0) {
          setActiveNoteId(filtered[0].id);
        } else {
          setActiveNoteId('');
        }
        return filtered;
      }
      return prev;
    });
    setActiveScreen('list');
  }, []);

  const moveNote = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= notesList.length) return;
    setNotesList(prev => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
    if (keySoundsEnabled) {
      playKeySound('Space', keySoundProfile, keySoundVolume);
    }
  };

  const deleteNoteById = React.useCallback((id: string) => {
    const actId = activeNoteIdRef.current;

    setNotesList(prev => {
      const newList = prev.filter(n => n.id !== id);
      if (newList.length === 0) {
        setActiveNoteId('');
        setActiveScreen('list');
      } else if (actId === id) {
        setActiveNoteId(newList[0].id);
      }
      return newList;
    });
  }, []);

  const updateActiveNote = (updates: Partial<Note>) => {
    const actId = activeNoteIdRef.current;
    const nowStamp = Date.now();

    setNotesList(prev => 
      prev.map(n => 
        n.id === actId 
          ? { ...n, ...updates, updatedAt: nowStamp } 
          : n
      )
    );
  };

  const triggerDeleteNote = (id: string) => {
    setNoteToDelete(id);
  };

  const handleDeleteNote = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    triggerDeleteNote(id);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMeta = e.metaKey || e.ctrlKey;
      
      // Cmd/Ctrl + N -> Create new note
      if (isMeta && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        createNewNote();
      }
      
      // Cmd/Ctrl + B -> Toggle between Notes List and Editor
      if (isMeta && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        if (activeScreen === 'editor') {
          goBackToList();
        } else if (activeNoteId || notesList[0]) {
          openNote(activeNoteId || notesList[0].id);
        }
      }
      
      // Cmd/Ctrl + F -> Focus search on List page
      if (isMeta && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setIsRearranging(false);
        setIsSettingsExpanded(false);
        setActiveScreen('list');
        setTimeout(() => {
          searchInputRef.current?.focus();
          searchInputRef.current?.select();
        }, 80);
      }
      
      // Cmd/Ctrl + D -> Toggle Dark Mode
      if (isMeta && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setIsDarkMode(prev => !prev);
      }
      
      // Cmd/Ctrl + / -> Toggle distraction-free focus mode
      if (isMeta && e.key === '/') {
        e.preventDefault();
        setFocusMode(prev => !prev);
      }
      
      // Cmd/Ctrl + S -> Prevent browser Save Page dialog (notes auto-save locally)
      if (isMeta && e.key.toLowerCase() === 's') {
        e.preventDefault();
        localStorage.setItem('digital_window_all_notes', JSON.stringify(notesList));
      }

      // Cmd/Ctrl + Shift + Backspace -> Delete current active note
      if (isMeta && e.shiftKey && (e.key === 'Backspace' || e.key === 'Delete')) {
        e.preventDefault();
        if (activeNoteId && activeScreen === 'editor') {
          triggerDeleteNote(activeNoteId);
        }
      }

      // Cmd/Ctrl + Shift + C -> Toggle Clock
      if (isMeta && e.shiftKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        setShowClock(prev => !prev);
      }

      // Cmd/Ctrl + Shift + S -> Toggle Stats Panel
      if (isMeta && e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        setShowStatusBar(prev => !prev);
      }
      
      // Escape -> Turn off distraction-free focus mode if on, close settings, or clear search
      if (e.key === 'Escape') {
        if (focusMode) {
          setFocusMode(false);
        } else if (isSettingsExpanded) {
          setIsSettingsExpanded(false);
        } else if (searchQuery) {
          setSearchQuery('');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [createNewNote, deleteNoteById, goBackToList, openNote, activeNoteId, activeScreen, focusMode, searchQuery, isSettingsExpanded, notesList]);

  useEffect(() => {
    const handleCloseMenu = (e: MouseEvent) => {
      // Check if contextMenuRef exists and if the click was inside the context menu itself,
      // in which case we don't close here, we let the button's onClick take priority first
      if (contextMenuRef.current?.contains(e.target as Node)) {
        return;
      }
      setContextMenu(null);
    };
    window.addEventListener('click', handleCloseMenu);
    window.addEventListener('contextmenu', handleCloseMenu);
    return () => {
      window.removeEventListener('click', handleCloseMenu);
      window.removeEventListener('contextmenu', handleCloseMenu);
    };
  }, []);

  const handleContextMenu = (e: React.MouseEvent) => {
    if (activeScreen !== 'editor') return;
    if (e.shiftKey) return;
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    const target = e.target as HTMLElement;
    
    // Do not show custom context menu if right-clicking on a divider (horizontal rule)
    const isDivider = 
      target.tagName === 'HR' || 
      target.closest('hr') || 
      target.closest('[data-type="horizontalRule"]') ||
      (target.classList.contains('ProseMirror-selectednode') && target.querySelector('hr')) ||
      target.closest('.ProseMirror-selectednode') ||
      (editor && !editor.isDestroyed && editor.state.selection && 'node' in editor.state.selection && (editor.state.selection as any).node?.type?.name === 'horizontalRule' && target.closest('.tiptap'));
      
    if (isDivider) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    
    // Allow default right-click inside the search input or buttons not related to editor components
    const isSearchInputOrSidebarButton = target.closest('input') && !target.closest('.title-input-field') && !target.classList.contains('tiptap') && !target.closest('.tiptap');
    if (isSearchInputOrSidebarButton) {
      return;
    }

    e.preventDefault();
    e.stopPropagation(); // Avoid triggering window's contextmenu immediately

    const menuWidth = 260;
    const menuHeight = 620;
    let x = e.clientX;
    let y = e.clientY;

    if (x + menuWidth > window.innerWidth) {
      x = window.innerWidth - menuWidth - 10;
    }
    if (y + menuHeight > window.innerHeight) {
      y = window.innerHeight - menuHeight - 10;
    }

    x = Math.max(10, x);
    y = Math.max(10, y);

    setContextMenu({ x, y, visible: true });
  };



  const handleTouchStart = (e: React.TouchEvent) => {
    if (activeScreen !== 'editor' || (!isMobile && !isTouchDevice) || e.touches.length !== 1) {
      swipeTouchRef.current = null;
      return;
    }
    const target = e.target as HTMLElement | null;
    const isIgnoredTarget = Boolean(
      target?.closest('input[type="range"], [data-no-swipe="true"], .ProseMirror-selectednode')
    );
    const touch = e.touches[0];

    if (isExportOpen) {
      swipeTouchRef.current = {
        startX: touch.clientX,
        startY: touch.clientY,
        lastX: touch.clientX,
        lastTime: Date.now(),
        lockedAxis: null,
        ignored: isIgnoredTarget,
        mode: 'close-export',
        velocity: 0,
      };
      return;
    }

    const isBackEdge = touch.clientX <= Math.max(110, window.innerWidth * 0.36);
    const isExportEdge = touch.clientX >= window.innerWidth - Math.max(96, window.innerWidth * 0.28);

    swipeTouchRef.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      lastX: touch.clientX,
      lastTime: Date.now(),
      lockedAxis: null,
      ignored: isIgnoredTarget || (!isBackEdge && !isExportEdge),
      mode: isExportEdge ? 'open-export' : 'back',
      velocity: 0,
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const state = swipeTouchRef.current;
    if (!state || state.ignored || e.touches.length !== 1) return;

    const touch = e.touches[0];
    const dx = touch.clientX - state.startX;
    const dy = touch.clientY - state.startY;
    const now = Date.now();
    const dt = now - state.lastTime;
    if (dt > 0) {
      state.velocity = (touch.clientX - state.lastX) / dt;
    }
    state.lastX = touch.clientX;
    state.lastTime = now;

    if (state.lockedAxis === null) {
      if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.15) {
        state.lockedAxis = 'y';
        return;
      }

      if (state.mode === 'back' && dx > 7) {
        state.lockedAxis = 'x';
        isSwipingRef.current = true;
        setIsSwipingBack(true);
        editorX.stop();
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
      } else if (state.mode === 'open-export' && dx < -7) {
        state.lockedAxis = 'x';
        isSwipingExportRef.current = true;
        setIsSwipingExport(true);
        exportX.stop();
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
      } else if (state.mode === 'close-export' && dx > 7) {
        state.lockedAxis = 'x';
        isSwipingExportRef.current = true;
        setIsSwipingExport(true);
        exportX.stop();
      } else {
        state.lockedAxis = 'y';
        return;
      }
    }

    if (state.lockedAxis === 'x') {
      if (state.mode === 'back') {
        const nextX = Math.min(viewportWidth, Math.max(0, dx));
        editorX.set(nextX);
      } else if (state.mode === 'open-export') {
        const nextX = Math.max(0, Math.min(exportDrawerWidth, exportDrawerWidth + dx));
        exportX.set(nextX);
      } else if (state.mode === 'close-export') {
        const nextX = Math.max(0, Math.min(exportDrawerWidth, dx));
        exportX.set(nextX);
      }
    }
  };

  const handleTouchEnd = () => {
    const state = swipeTouchRef.current;
    swipeTouchRef.current = null;
    if (!state || state.lockedAxis !== 'x') return;

    const v = state.velocity;

    if (state.mode === 'back') {
      isSwipingRef.current = false;
      const currentX = editorX.get();
      const shouldGoBack = currentX > viewportWidth * 0.28 || v > 0.35;
      if (shouldGoBack) {
        goBackToList();
        animate(editorX, viewportWidth, { type: 'spring', stiffness: 420, damping: 40, mass: 0.85 });
      } else {
        animate(editorX, 0, { type: 'spring', stiffness: 420, damping: 40, mass: 0.85 });
      }
      setIsSwipingBack(false);
    } else if (state.mode === 'open-export') {
      isSwipingExportRef.current = false;
      const currentX = exportX.get();
      const shouldOpen = currentX < exportDrawerWidth * 0.72 || v < -0.35;
      if (shouldOpen) {
        setIsExportOpen(true);
        animate(exportX, 0, { type: 'spring', stiffness: 420, damping: 40, mass: 0.85 });
      } else {
        setIsExportOpen(false);
        animate(exportX, exportDrawerWidth, { type: 'spring', stiffness: 420, damping: 40, mass: 0.85 });
      }
      setIsSwipingExport(false);
    } else if (state.mode === 'close-export') {
      isSwipingExportRef.current = false;
      const currentX = exportX.get();
      const shouldClose = currentX > exportDrawerWidth * 0.28 || v > 0.35;
      if (shouldClose) {
        setIsExportOpen(false);
        animate(exportX, exportDrawerWidth, { type: 'spring', stiffness: 420, damping: 40, mass: 0.85 });
      } else {
        setIsExportOpen(true);
        animate(exportX, 0, { type: 'spring', stiffness: 420, damping: 40, mass: 0.85 });
      }
      setIsSwipingExport(false);
    }
  };

  const handleTouchCancel = () => {
    handleTouchEnd();
  };

  const funkyBorder = 'border-[2.5px] sm:border-[3px] border-black';
  const funkyShadow = 'shadow-[3px_3px_0px_#000] sm:shadow-[6px_6px_0px_#000] [@media(hover:hover)]:hover:shadow-[3px_3px_0px_#000]';
  const funkyActive = '[@media(hover:hover)]:hover:translate-x-[3px] [@media(hover:hover)]:hover:translate-y-[3px] active:shadow-none active:translate-x-[3px] sm:active:translate-x-[4px] active:translate-y-[3px] sm:active:translate-y-[4px]';
  const funkyTransition = 'transition-[transform,box-shadow,background-color,color,opacity] duration-150 ease-out';
  const actionBtn = `flex flex-shrink-0 whitespace-nowrap items-center justify-center gap-1 sm:gap-2 px-2 py-1 sm:px-4 sm:py-2 text-xs sm:text-sm font-black ${funkyTransition} ${funkyBorder} ${funkyShadow} ${funkyActive} uppercase cursor-pointer`;
  const hideNavInFocusMode = focusMode && (isMobile || isTouchDevice);

  return (
    <div 
      onContextMenu={handleContextMenu}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
      style={{ 
        backgroundImage: showGridBg ? `radial-gradient(${themeModeSettings.text}10 3px, transparent 3px)` : 'none', 
        backgroundSize: '32px 32px',
        backgroundColor: themeModeSettings.bg,
        color: themeModeSettings.text,
        height: 'var(--app-height, 100dvh)'
      }}
      className={`relative w-full h-screen h-[100dvh] flex flex-row font-sans overflow-hidden transition-colors duration-200`}
    >
      <style>{`
        /* Dynamic Theme Palette Override Stylesheet */


        /* 1. Force retro elements to use active theme's matching text color with low opacity, creating softer lines */
        .border-black,
        .border-r-black,
        .border-b-black,
        .border-t-black,
        .border-current,
        .border-\\[3px\\],
        .border-\\[4px\\],
        .border-\\[2\\.5px\\] {
          border-color: ${isDarkMode ? `${themeModeSettings.text}1F` : `${themeModeSettings.text}55`} !important; /* Soft, themed border accent */
        }

        .border-black\\/15 {
          border-color: ${isDarkMode ? `${themeModeSettings.text}10` : `${themeModeSettings.text}22`} !important;
        }
        
        .border-black\\/10 {
          border-color: ${isDarkMode ? `${themeModeSettings.text}0C` : `${themeModeSettings.text}18`} !important;
        }

        /* 2. Soft translucent shadows for retro components, cards, buttons, avoiding harsh solid dark/light */
        .shadow-\\[8px_0px_0px_\\#000\\],
        .shadow-\\[8px_0px_0px_#000\\] {
          box-shadow: 8px 0px 0px ${themeModeSettings.text}26 !important; /* ~15% opacity current theme text color shadow */
        }
        
        .shadow-\\[6px_6px_0px_\\#000\\],
        .shadow-\\[6px_6px_0px_\\#fff\\],
        .shadow-\\[6px_6px_0px_#000\\] {
          box-shadow: 6px 6px 0px ${themeModeSettings.text}26 !important;
        }
        
        .shadow-\\[4px_4px_0px_\\#000\\],
        .shadow-\\[4px_4px_0px_\\#fff\\],
        .shadow-\\[4px_4px_0px_#000\\] {
          box-shadow: 4px 4px 0px ${themeModeSettings.text}22 !important;
        }
        
        .shadow-\\[3px_3px_0px_\\#000\\],
        .shadow-\\[3px_3px_0px_\\#fff\\],
        .shadow-\\[3px_3px_0px_#000\\] {
          box-shadow: 3px 3px 0px ${themeModeSettings.text}22 !important;
        }
        
        .shadow-\\[2px_2px_0px_\\#000\\],
        .shadow-\\[2px_2px_0px_\\#fff\\],
        .shadow-\\[2px_2px_0px_#000\\] {
          box-shadow: 2px 2px 0px ${themeModeSettings.text}1a !important;
        }

        /* Hover shadow adjustments */
        .hover\\:shadow-\\[3px_3px_0px_\\#000\\]:hover {
          box-shadow: 3px 3px 0px ${themeModeSettings.text}33 !important;
        }

        /* 3. Button Hover behavior: uses the active theme highlight accent */
        .menu-btn:hover {
          background-color: ${themeModeSettings.activeNoteBg} !important;
          color: ${themeModeSettings.activeNoteText} !important;
        }

        /* Context Menu item styles */
        .context-menu-item {
          color: ${themeModeSettings.cardText} !important;
          border: 2px solid transparent !important;
          background-color: transparent !important;
          transition: all 75ms ease-out !important;
        }
        .context-menu-item:hover:not(:disabled) {
          background-color: ${themeModeSettings.activeNoteBg} !important;
          color: ${themeModeSettings.activeNoteText} !important;
          border-color: ${themeModeSettings.text}33 !important;
        }
        .context-menu-delete-item {
          color: #ff5555 !important;
          border: 2px solid transparent !important;
          background-color: transparent !important;
          transition: all 75ms ease-out !important;
        }
        .context-menu-delete-item:hover:not(:disabled) {
          background-color: #ff5555 !important;
          color: #ffffff !important;
          border-color: #ff5555 !important;
        }
        
        /* 5. Custom scrollbar track/thumb thematic integration */
        ::-webkit-scrollbar-track {
          border-left: 1px solid ${themeModeSettings.text}1c !important;
          background: transparent !important;
        }
        ::-webkit-scrollbar-thumb {
          background: ${themeModeSettings.text}2b !important; /* ~17% opacity themed thumb */
          border-left: 1px solid ${themeModeSettings.text}1c !important;
        }
        
        /* 6. Settings Panel specifics */
        .bg-black\\/5 {
          background-color: ${themeModeSettings.text}0d !important; /* ~5% opacity */
        }
        .hover\\:bg-black\\/5:hover {
          background-color: ${themeModeSettings.text}1a !important; /* ~10% opacity */
        }
        
        /* Selection stats panel line divider */
        .bg-black\\/40 {
          background-color: ${themeModeSettings.text}40 !important; /* 25% opacity */
        }

        /* 7. Input/Placeholder thematic consistency */
        input::placeholder,
        textarea::placeholder {
          color: ${themeModeSettings.text} !important;
          opacity: 0.25 !important;
        }
        
        /* Inactive items opacity */
        .opacity-50 {
          opacity: 0.65 !important;
        }
        
        /* Font buttons alignment */
        .text-black\\/60 {
          color: ${themeModeSettings.text}99 !important;
        }

      `}</style>

      {/* SCREEN 1: First Page — Apple-Notes-Inspired List (Mobile) & Gallery (Desktop) */}
      <motion.div
        style={{
          x: listX,
          backgroundImage: showGridBg ? `radial-gradient(${themeModeSettings.text}10 3px, transparent 3px)` : 'none',
          backgroundSize: '32px 32px',
          backgroundColor: themeModeSettings.bg,
          color: themeModeSettings.text,
          pointerEvents: activeScreen === 'list' ? 'auto' : 'none',
        }}
        aria-hidden={activeScreen !== 'list'}
        className="absolute inset-0 z-10 flex flex-col overflow-hidden overscroll-none will-change-transform select-none"
      >
        <div
          style={{
            paddingLeft: 'env(safe-area-inset-left, 0px)',
            paddingRight: 'env(safe-area-inset-right, 0px)',
          }}
          className="w-full max-w-6xl mx-auto h-full flex flex-col min-h-0 overflow-hidden"
        >
          {/* Top Header */}
          <header
            style={{
              paddingTop: 'calc(env(safe-area-inset-top, 0px) + 14px)',
            }}
            className="flex flex-col gap-3 px-4 pb-3 sm:px-6 lg:px-10 sm:pt-6 sm:pb-4 flex-shrink-0 touch-none overscroll-none"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 32 32"
                  className="w-9 h-9 sm:w-10 sm:h-10 flex-shrink-0"
                  aria-hidden="true"
                >
                  <rect x="5" y="5" width="24" height="24" rx="3" fill="#000000" />
                  <rect x="2" y="2" width="24" height="24" rx="3" fill="#FFE800" stroke="#000000" strokeWidth="2.5" />
                  <path d="M7 9 L21 9" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M7 15 L17 15" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M7 21 L13 21" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-2.5 min-w-0">
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight uppercase leading-none truncate">
                    {isSettingsExpanded ? 'SETTINGS' : 'WEB NOTES'}
                  </h1>
                  {!isSettingsExpanded && notesList.length > 0 && (
                    <span className="text-[10px] sm:text-xs font-mono font-black uppercase tracking-wider opacity-60 flex-shrink-0 mt-0.5 sm:mt-0">
                      {notesList.length} {notesList.length === 1 ? 'NOTE' : 'NOTES'}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                {!isSettingsExpanded ? (
                  <>
                    {/* Desktop quick toggles (Mobile keeps these in bottom bar) */}
                    {notesList.length > 0 && (
                      <div className="hidden sm:flex items-center gap-1.5 mr-1">
                        <button
                          type="button"
                          onClick={() => {
                            setFocusMode(p => !p);
                            if (keySoundsEnabled) playKeySound('Space', keySoundProfile, keySoundVolume);
                          }}
                          style={focusMode
                            ? { backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }
                            : { backgroundColor: themeModeSettings.cardBg, color: themeModeSettings.cardText }
                          }
                          className="p-2 border-[3px] border-black shadow-[3px_3px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-transform cursor-pointer touch-manipulation"
                          title={focusMode ? "Focus Mode: ON" : "Focus Mode: OFF"}
                          aria-label="Toggle focus mode"
                        >
                          {focusMode ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => setKeySoundsEnabled(p => !p)}
                          style={keySoundsEnabled
                            ? { backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }
                            : { backgroundColor: themeModeSettings.cardBg, color: themeModeSettings.cardText }
                          }
                          className="p-2 border-[3px] border-black shadow-[3px_3px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-transform cursor-pointer touch-manipulation"
                          title={keySoundsEnabled ? "Typing Sounds: ON" : "Typing Sounds: OFF"}
                          aria-label="Toggle typing sounds"
                        >
                          {keySoundsEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowStatusBar(p => !p);
                            if (keySoundsEnabled) playKeySound('Space', keySoundProfile, keySoundVolume);
                          }}
                          style={showStatusBar
                            ? { backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }
                            : { backgroundColor: themeModeSettings.cardBg, color: themeModeSettings.cardText }
                          }
                          className="p-2 border-[3px] border-black shadow-[3px_3px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-transform cursor-pointer touch-manipulation"
                          title={showStatusBar ? "Stats Bar: ON" : "Stats Bar: OFF"}
                          aria-label="Toggle stats bar"
                        >
                          <Info size={18} />
                        </button>
                      </div>
                    )}
                    {notesList.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setIsRearranging(p => !p);
                          if (keySoundsEnabled) playKeySound('Space', keySoundProfile, keySoundVolume);
                        }}
                        style={isRearranging
                          ? { backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }
                          : { backgroundColor: themeModeSettings.cardBg, color: themeModeSettings.cardText }
                        }
                        className="hidden sm:flex p-2 border-[3px] border-black shadow-[3px_3px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-transform cursor-pointer touch-manipulation"
                        title={isRearranging ? "Done Rearranging" : "Rearrange Notes"}
                        aria-label={isRearranging ? "Done rearranging notes" : "Rearrange notes"}
                      >
                        {isRearranging ? <Check size={18} /> : <ArrowUpDown size={18} />}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (keySoundsEnabled) playKeySound('Space', keySoundProfile, keySoundVolume);
                        setIsDarkMode(prev => !prev);
                      }}
                      style={{ backgroundColor: themeModeSettings.cardBg, color: themeModeSettings.cardText }}
                      className="hidden sm:flex p-2 border-[3px] border-black shadow-[3px_3px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-transform cursor-pointer touch-manipulation"
                      title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                      aria-label="Toggle theme"
                    >
                      {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsRearranging(false);
                        setIsSettingsExpanded(true);
                      }}
                      style={{ backgroundColor: themeModeSettings.cardBg, color: themeModeSettings.cardText }}
                      className="p-1.5 sm:p-2 border-[2.5px] sm:border-[3px] border-black shadow-[2px_2px_0px_#000] sm:shadow-[3px_3px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-transform cursor-pointer touch-manipulation"
                      title="Settings"
                      aria-label="Open settings"
                    >
                      <Settings className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                    </button>
                    {notesList.length > 0 && (
                      <button
                        type="button"
                        onClick={createNewNote}
                        style={{ backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }}
                        className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 font-black text-xs uppercase border-[3px] border-black shadow-[3px_3px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-transform cursor-pointer ml-1"
                        title="Create new note (Ctrl/Cmd + N)"
                      >
                        <Edit3 size={16} />
                        <span>NEW NOTE</span>
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsSettingsExpanded(false)}
                    style={{ backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }}
                    className="p-1.5 sm:p-2 border-[2.5px] sm:border-[3px] border-black shadow-[2px_2px_0px_#000] sm:shadow-[3px_3px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-transform cursor-pointer touch-manipulation"
                    title="Close Settings"
                    aria-label="Close settings"
                  >
                    <X className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </button>
                )}
              </div>
            </div>

            {!isSettingsExpanded && !isRearranging && notesList.length > 0 && (
              <div className="relative touch-manipulation">
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="SEARCH NOTES..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    playClick(e.key);
                  }}
                  style={{ backgroundColor: themeModeSettings.cardBg, color: themeModeSettings.cardText }}
                  className="w-full pl-10 pr-9 py-2.5 font-mono text-base sm:text-xs font-black uppercase tracking-wider border-[3px] border-black shadow-[3px_3px_0px_#000] placeholder:text-black/40 dark:placeholder:text-[#F4F4F5]/40 focus:outline-none focus:ring-0 touch-manipulation"
                />
                <Search
                  size={15}
                  style={{ color: themeModeSettings.cardText }}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-60 pointer-events-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 cursor-pointer touch-manipulation"
                    title="Clear search"
                    aria-label="Clear search"
                  >
                    <X size={15} className="text-red-500" />
                  </button>
                )}
              </div>
            )}
          </header>

          {/* Main List / Settings / Empty State Content */}
          <div className="flex-1 min-h-0 relative overflow-hidden">
            <AnimatePresence initial={false}>
              {isSettingsExpanded ? (
                <motion.div
                  key="settings-group"
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 24 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    paddingLeft: 'calc(env(safe-area-inset-left, 0px) + 16px)',
                    paddingRight: 'calc(env(safe-area-inset-right, 0px) + 16px)',
                    paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)',
                  }}
                  className="absolute inset-0 flex flex-col min-h-0 overflow-hidden font-sans will-change-transform"
                >
                <div className="w-full max-w-2xl mx-auto h-full flex flex-col gap-3 sm:gap-4 min-h-0 justify-between">
                <div className="flex-1 flex flex-col gap-4 min-h-0">
                  {/* Settings Tab Selector */}
                  <div className="grid grid-cols-3 border-[3px] border-black p-0.5 bg-neutral-100 dark:bg-neutral-900 shadow-[2px_2px_0px_#000] flex-shrink-0 text-[10px] sm:text-[10.5px] font-black tracking-wider uppercase">
                    {(['display', 'themes', 'sound'] as const).map(tab => (
                      <button
                        key={tab}
                        onClick={() => setSettingsTab(tab)}
                        style={settingsTab === tab ? {
                          backgroundColor: themeModeSettings.activeNoteBg,
                          color: themeModeSettings.activeNoteText
                        } : {
                          color: themeModeSettings.cardText
                        }}
                        className={`py-1.5 text-center transition-all flex items-center justify-center gap-1 cursor-pointer ${
                          settingsTab === tab 
                            ? 'shadow-sm font-black' 
                            : 'opacity-75 hover:opacity-100 font-extrabold'
                        }`}
                      >
                        {tab === 'display' && <Eye size={11} />}
                        {tab === 'themes' && <Sun size={11} />}
                        {tab === 'sound' && <Volume2 size={11} />}
                        <span className="uppercase">{tab}</span>
                      </button>
                    ))}
                  </div>

                  <div className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain touch-pan-y pr-1 pt-1 custom-scrollbar flex flex-col gap-4">
                    {settingsTab === 'display' && (
                      <motion.div 
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                        className="flex flex-col gap-3"
                      >
                        {/* Show Clock */}
                        <div className="flex items-center justify-between w-full p-3 sm:p-4 border-[3px] border-black rounded-sm bg-black/5 relative">
                          <div className="flex flex-col text-left pr-2 flex-1 min-w-0">
                            <span className="uppercase text-xs font-black tracking-wider leading-tight">Show Clock</span>
                            <span className="text-[10px] font-sans tracking-wide font-medium opacity-60 leading-normal mt-0.5">DISPLAY LOCAL TIME INDICATOR IN STATUS BAR</span>
                          </div>
                          <button
                            onClick={() => {
                              setShowClock(prev => !prev);
                              if (keySoundsEnabled) playKeySound('Space', keySoundProfile);
                            }}
                            style={{
                              backgroundColor: showClock ? themeModeSettings.activeNoteBg : themeModeSettings.sidebarBg,
                            }}
                            className="w-12 h-[26px] border-[3px] border-black flex items-center p-[2px] cursor-pointer rounded-sm transition-colors duration-150 select-none shadow-[1.5px_1.5px_0px_#000] active:translate-x-[0.5px] active:translate-y-[0.5px] active:shadow-[1px_1px_0px_#000]"
                            title={`Turn clock ${showClock ? 'OFF' : 'ON'}`}
                          >
                            <motion.div 
                              style={{
                                backgroundColor: showClock ? themeModeSettings.activeNoteText : themeModeSettings.cardText,
                              }}
                              className="w-[16px] h-[16px] border-[2px] border-black flex-shrink-0 rounded-[1px] shadow-[1px_1px_0px_rgba(0,0,0,0.15)]"
                              animate={{ x: showClock ? 20 : 0 }}
                              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                            />
                          </button>
                        </div>

                        {/* Show Stats Panel */}
                        <div className="flex items-center justify-between w-full p-3 sm:p-4 border-[3px] border-black rounded-sm bg-black/5 relative">
                          <div className="flex flex-col text-left pr-2 flex-1 min-w-0">
                            <span className="uppercase text-xs font-black tracking-wider leading-tight">Show Stats Panel</span>
                            <span className="text-[10px] font-sans tracking-wide font-medium opacity-60 leading-normal mt-0.5">SHOW WORD AND CHARACTER COUNTS IN STATUS BAR</span>
                          </div>
                          <button
                            onClick={() => {
                              setShowStatusBar(prev => !prev);
                              if (keySoundsEnabled) playKeySound('Space', keySoundProfile);
                            }}
                            style={{
                              backgroundColor: showStatusBar ? themeModeSettings.activeNoteBg : themeModeSettings.sidebarBg,
                            }}
                            className="w-12 h-[26px] border-[3px] border-black flex items-center p-[2px] cursor-pointer rounded-sm transition-colors duration-150 select-none shadow-[1.5px_1.5px_0px_#000] active:translate-x-[0.5px] active:translate-y-[0.5px] active:shadow-[1px_1px_0px_#000]"
                            title={`Turn stats ${showStatusBar ? 'OFF' : 'ON'}`}
                          >
                            <motion.div 
                              style={{
                                backgroundColor: showStatusBar ? themeModeSettings.activeNoteText : themeModeSettings.cardText,
                              }}
                              className="w-[16px] h-[16px] border-[2px] border-black flex-shrink-0 rounded-[1px] shadow-[1px_1px_0px_rgba(0,0,0,0.15)]"
                              animate={{ x: showStatusBar ? 20 : 0 }}
                              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                            />
                          </button>
                        </div>

                        {/* Distraction-Free Mode */}
                        <div className="flex items-center justify-between w-full p-3 sm:p-4 border-[3px] border-black rounded-sm bg-black/5 relative" title="Hides toolbars when typing. Hover over top to reveal.">
                          <div className="flex flex-col text-left pr-2 flex-1 min-w-0">
                            <span className="uppercase text-xs font-black tracking-wider leading-tight">Focus Mode</span>
                            <span className="text-[10px] font-sans tracking-wide font-medium opacity-60 leading-normal mt-0.5">HIDES FORMATTING CONTROLS AND BARS WHEN TYPING</span>
                          </div>
                          <button
                            onClick={() => {
                              setFocusMode(prev => !prev);
                              if (keySoundsEnabled) playKeySound('Space', keySoundProfile);
                            }}
                            style={{
                              backgroundColor: focusMode ? themeModeSettings.activeNoteBg : themeModeSettings.sidebarBg,
                            }}
                            className="w-12 h-[26px] border-[3px] border-black flex items-center p-[2px] cursor-pointer rounded-sm transition-colors duration-150 select-none shadow-[1.5px_1.5px_0px_#000] active:translate-x-[0.5px] active:translate-y-[0.5px] active:shadow-[1px_1px_0px_#000]"
                            title={`Turn focus mode ${focusMode ? 'OFF' : 'ON'}`}
                          >
                            <motion.div 
                              style={{
                                backgroundColor: focusMode ? themeModeSettings.activeNoteText : themeModeSettings.cardText,
                              }}
                              className="w-[16px] h-[16px] border-[2px] border-black flex-shrink-0 rounded-[1px] shadow-[1px_1px_0px_rgba(0,0,0,0.15)]"
                              animate={{ x: focusMode ? 20 : 0 }}
                              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                            />
                          </button>
                        </div>

                        {/* Show Grid Backdrop */}
                        <div className="flex items-center justify-between w-full p-3 sm:p-4 border-[3px] border-black rounded-sm bg-black/5 relative">
                          <div className="flex flex-col text-left pr-2 flex-1 min-w-0">
                            <span className="uppercase text-xs font-black tracking-wider leading-tight">Dotted Grid</span>
                            <span className="text-[10px] font-sans tracking-wide font-medium opacity-60 leading-normal mt-0.5">DISPLAY EXPERIMENTAL GEOMETRIC DOT PATTERN IN BACKGROUND</span>
                          </div>
                          <button
                            onClick={() => {
                              setShowGridBg(prev => !prev);
                              playClick('Space');
                            }}
                            style={{
                              backgroundColor: showGridBg ? themeModeSettings.activeNoteBg : themeModeSettings.sidebarBg,
                            }}
                            className="w-12 h-[26px] border-[3px] border-black flex items-center p-[2px] cursor-pointer rounded-sm transition-colors duration-150 select-none shadow-[1.5px_1.5px_0px_#000] active:translate-x-[0.5px] active:translate-y-[0.5px] active:shadow-[1px_1px_0px_#000]"
                            title={`Turn backdrop grid ${showGridBg ? 'OFF' : 'ON'}`}
                          >
                            <motion.div 
                              style={{
                                backgroundColor: showGridBg ? themeModeSettings.activeNoteText : themeModeSettings.cardText,
                              }}
                              className="w-[16px] h-[16px] border-[2px] border-black flex-shrink-0 rounded-[1px] shadow-[1px_1px_0px_rgba(0,0,0,0.15)]"
                              animate={{ x: showGridBg ? 20 : 0 }}
                              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                            />
                          </button>
                        </div>

                        {/* Font Style Section */}
                        <div className="flex flex-col gap-1.5 mt-2">
                          <span className="text-xs uppercase tracking-wider font-black px-1 opacity-80">editor font options</span>
                          <div style={{ backgroundColor: themeModeSettings.cardBg }} className="grid grid-cols-3 gap-1 border-[3px] border-black p-1">
                            {(['sans', 'mono', 'serif'] as const).map(f => (
                              <button
                                key={f}
                                onClick={() => {
                                  setFontPreference(f);
                                  playClick('Space');
                                }}
                                style={fontPreference === f ? {
                                  backgroundColor: themeModeSettings.activeNoteBg,
                                  color: themeModeSettings.activeNoteText,
                                  borderColor: themeModeSettings.activeNoteBg
                                } : {
                                  backgroundColor: themeModeSettings.sidebarBg,
                                  color: themeModeSettings.cardText,
                                  borderColor: "transparent"
                                }}
                                className={`py-1.5 text-xs font-black uppercase border-2 transition-all duration-75 cursor-pointer ${
                                  fontPreference === f
                                    ? 'shadow-[2px_2px_0px_#000]'
                                    : 'text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white font-extrabold'
                                }`}
                              >
                                {f === 'sans' ? 'normal' : f}
                              </button>
                            ))}
                          </div>
                        </div>


                        {/* Home Screen / Install Shortcut */}
                        <div className="mt-1">
                          <PWAInstallButton themeModeSettings={themeModeSettings} variant="settings" />
                        </div>

                      </motion.div>
                    )}

                    {settingsTab === 'themes' && (
                      <motion.div 
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col gap-3 animate-fade-in"
                      >
                        {/* App Theme Selection */}
                        <div className="flex flex-col gap-1.5">
                          <span className="text-xs uppercase tracking-wider font-extrabold px-1 opacity-80">App Theme Options</span>
                          <div style={{ backgroundColor: themeModeSettings.cardBg }} className="flex flex-col gap-1.5 p-1.5 border-[3px] border-black max-h-[220px] overflow-y-auto custom-scrollbar">
                            {APP_THEMES.map(theme => {
                              const isSelected = selectedThemeId === theme.id;
                              const currentSettings = isDarkMode ? theme.dark : theme.light;
                              
                              return (
                                <button
                                  key={theme.id}
                                  type="button"
                                  onClick={() => setSelectedThemeId(theme.id)}
                                  style={isSelected ? {
                                    backgroundColor: themeModeSettings.activeNoteBg,
                                    color: themeModeSettings.activeNoteText,
                                    borderColor: themeModeSettings.activeNoteBg
                                  } : {
                                    backgroundColor: themeModeSettings.sidebarBg,
                                    color: themeModeSettings.cardText,
                                    borderColor: "transparent"
                                  }}
                                  className={`w-full group text-left p-2 border-2 select-none cursor-pointer flex items-center justify-between gap-3 ${funkyTransition} ${
                                    isSelected 
                                      ? 'font-black shadow-[2px_2px_0px_#000]' 
                                      : 'font-bold hover:opacity-90'
                                  }`}
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    {/* Visual Color Swatch */}
                                    <div className="flex items-center -space-x-1 flex-shrink-0">
                                      <div className="w-3.5 h-3.5 rounded-full border border-black/25 shadow-sm" style={{ backgroundColor: currentSettings.bg }} title="Page BG" />
                                      <div className="w-3.5 h-3.5 rounded-full border border-black/25 shadow-sm" style={{ backgroundColor: currentSettings.sidebarBg }} title="Sidebar" />
                                      <div className="w-3.5 h-3.5 rounded-full border border-black/25 shadow-sm" style={{ backgroundColor: currentSettings.cardBg }} title="Card" />
                                      <div className="w-3.5 h-3.5 rounded-full border border-black/25 shadow-sm" style={{ backgroundColor: currentSettings.activeNoteBg }} title="Active Note" />
                                    </div>
                                    <span className="text-[11px] uppercase tracking-wider truncate">
                                      {theme.name}
                                    </span>
                                  </div>
                                  
                                  <div className="flex items-center gap-1">
                                    {isSelected ? (
                                      <div 
                                        style={{ backgroundColor: themeModeSettings.bg, color: themeModeSettings.text }}
                                        className="flex items-center justify-center w-3.5 h-3.5 border border-current rounded-full"
                                      >
                                        <Check size={8} strokeWidth={3} />
                                      </div>
                                    ) : (
                                      <div className="w-3.5 h-3.5 border border-black/20 dark:border-white/20 rounded-full" />
                                    )}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {settingsTab === 'sound' && (
                      <motion.div 
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col gap-3 animate-fade-in"
                      >
                        {/* Keyboard Press Sounds */}
                        <div className="flex flex-col gap-1.5 w-full">
                          <div className="flex items-center justify-between w-full p-3 sm:p-4 border-[3px] border-black rounded-sm bg-black/5 relative">
                            <div className="flex flex-col text-left pr-2 flex-1 min-w-0">
                               <span className="uppercase text-xs font-black tracking-wider leading-tight">Typing clicks</span>
                               <span className="text-[10px] font-sans tracking-wide font-medium opacity-60 leading-normal mt-0.5">SATISFYING TYPEWRITER & MECHANICAL AUDIO</span>
                            </div>
                            <button
                              onClick={() => {
                                const nextState = !keySoundsEnabled;
                                setKeySoundsEnabled(nextState);
                                if (nextState) {
                                  playKeySound('Space', keySoundProfile, keySoundVolume);
                                }
                              }}
                              style={{
                                backgroundColor: keySoundsEnabled ? themeModeSettings.activeNoteBg : themeModeSettings.sidebarBg,
                              }}
                              className="w-12 h-[26px] border-[3px] border-black flex items-center p-[2px] cursor-pointer rounded-sm transition-colors duration-150 select-none shadow-[1.5px_1.5px_0px_#000] active:translate-x-[0.5px] active:translate-y-[0.5px] active:shadow-[1px_1px_0px_#000]"
                              title={`Turn typing clicks ${keySoundsEnabled ? 'OFF' : 'ON'}`}
                            >
                              <motion.div 
                                style={{
                                  backgroundColor: keySoundsEnabled ? themeModeSettings.activeNoteText : themeModeSettings.cardText,
                                }}
                                className="w-[16px] h-[16px] border-[2px] border-black flex-shrink-0 rounded-[1px] shadow-[1px_1px_0px_rgba(0,0,0,0.15)]"
                                animate={{ x: keySoundsEnabled ? 20 : 0 }}
                                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                              />
                            </button>
                          </div>

                          {/* Sound Profile Selectors */}
                          {keySoundsEnabled && (
                            <>
                              <div 
                                style={{ backgroundColor: themeModeSettings.cardBg }} 
                                className="grid grid-cols-2 gap-1 border-[3px] border-black p-1 w-[92%] mx-auto mt-0.5 animate-fade-in"
                              >
                                <button
                                  onClick={() => {
                                    setKeySoundProfile('thocky');
                                    playKeySound('Space', 'thocky', keySoundVolume);
                                  }}
                                  style={
                                    keySoundProfile === 'thocky'
                                      ? { backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText, borderColor: themeModeSettings.activeNoteBg }
                                      : { backgroundColor: themeModeSettings.sidebarBg, color: themeModeSettings.cardText, borderColor: 'transparent' }
                                  }
                                  className={`py-1.5 text-[10px] font-black uppercase tracking-wider border-2 hover:border-black/40 transition-all cursor-pointer`}
                                  title="Play soft, creamy mechanical thocks"
                                >
                                  Soft Thocky
                                </button>
                                <button
                                  onClick={() => {
                                    setKeySoundProfile('mechanical');
                                    playKeySound('Space', 'mechanical', keySoundVolume);
                                  }}
                                  style={
                                    keySoundProfile === 'mechanical'
                                      ? { backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText, borderColor: themeModeSettings.activeNoteBg }
                                      : { backgroundColor: themeModeSettings.sidebarBg, color: themeModeSettings.cardText, borderColor: 'transparent' }
                                  }
                                  className={`py-1.5 text-[10px] font-black uppercase tracking-wider border-2 hover:border-black/40 transition-all cursor-pointer`}
                                  title="Play crisp clacky mechanical typing sounds"
                                >
                                  Mechanical
                                </button>
                              </div>

                              {/* Volume Level Slider */}
                              <div className="flex flex-col gap-1 w-[92%] mx-auto mt-3 animate-fade-in">
                                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-wider opacity-80 px-0.5">
                                  <span>Volume Level</span>
                                  <span className="font-mono">{Math.round(keySoundVolume * 100)}%</span>
                                </div>
                                <div className="flex items-center gap-3">
                                  <input
                                    type="range"
                                    min="0"
                                    max="1"
                                    step="0.05"
                                    value={keySoundVolume}
                                    onChange={(e) => {
                                      const val = parseFloat(e.target.value);
                                      setKeySoundVolume(val);
                                      playKeySound('Space', keySoundProfile, val);
                                    }}
                                    className="flex-1 accent-black h-4 border-[3px] border-black bg-neutral-200 dark:bg-neutral-800 rounded-none cursor-pointer outline-none"
                                  />
                                </div>
                              </div>

                              {/* Typewriter Bell Toggle */}
                              <div className="flex items-center justify-between w-full p-3 sm:p-4 border-[3px] border-black rounded-sm bg-black/5 relative mt-3 animate-fade-in">
                                <div className="flex flex-col text-left pr-2 flex-1 min-w-0">
                                  <span className="uppercase text-xs font-black tracking-wider leading-tight">Return Bell Sound</span>
                                  <span className="text-[10px] font-sans tracking-wide font-medium opacity-60 leading-normal mt-0.5">PLAYS A METALLIC RING UPON ENTER KEY PRESS</span>
                                </div>
                                <button
                                  onClick={() => {
                                    const nextState = !bellSoundEnabled;
                                    setBellSoundEnabled(nextState);
                                    if (nextState) {
                                      playTypewriterBell(keySoundVolume);
                                    } else {
                                      playClick('Space');
                                    }
                                  }}
                                  style={{
                                    backgroundColor: bellSoundEnabled ? themeModeSettings.activeNoteBg : themeModeSettings.sidebarBg,
                                  }}
                                  className="w-12 h-[26px] border-[3px] border-black flex items-center p-[2px] cursor-pointer rounded-sm transition-colors duration-150 select-none shadow-[1.5px_1.5px_0px_#000] active:translate-x-[0.5px] active:translate-y-[0.5px] active:shadow-[1px_1px_0px_#000]"
                                  title={`Turn return bell ${bellSoundEnabled ? 'OFF' : 'ON'}`}
                                >
                                  <motion.div 
                                    style={{
                                      backgroundColor: bellSoundEnabled ? themeModeSettings.activeNoteText : themeModeSettings.cardText,
                                    }}
                                    className="w-[16px] h-[16px] border-[2px] border-black flex-shrink-0 rounded-[1px] shadow-[1px_1px_0px_rgba(0,0,0,0.15)]"
                                    animate={{ x: bellSoundEnabled ? 20 : 0 }}
                                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                                  />
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </motion.div>
                    )}




                  </div>
                </div>

                <div className="border-t-[3px] border-black pt-4 flex-shrink-0">
                  <button
                    onClick={() => setIsSettingsExpanded(false)}
                    style={{ backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }}
                    className={`w-full ${actionBtn} !py-3`}
                  >
                    BACK TO NOTES
                  </button>
                </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="notes-group"
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 flex flex-col min-h-0 justify-between overflow-hidden will-change-transform"
              >
                <div
                  className="flex-1 flex flex-col gap-3 min-h-0 px-4 sm:px-6 lg:px-10"
                >
                  {isRearranging && (
                    <div
                      style={{ backgroundColor: themeModeSettings.cardBg, color: themeModeSettings.cardText }}
                      className="w-full max-w-3xl mx-auto flex items-center justify-between gap-2 px-3 py-2 border-[3px] border-black font-mono text-[10px] font-black uppercase tracking-wider flex-shrink-0"
                    >
                      <span className="truncate opacity-80">Drag handle or tap arrows</span>
                      <button
                        type="button"
                        onClick={() => setIsRearranging(false)}
                        style={{ backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }}
                        className="px-2 py-0.5 border-[2px] border-black font-black cursor-pointer flex-shrink-0"
                      >
                        DONE
                      </button>
                    </div>
                  )}

                  <div
                    style={{
                      paddingBottom: notesList.length === 0 ? 'calc(env(safe-area-inset-bottom, 0px) + 16px)' : '20px',
                    }}
                    className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain touch-pan-y pt-1 no-scrollbar sm:custom-scrollbar sm:pr-1 flex flex-col gap-3"
                  >
                    {notesList.length === 0 ? (
                      <div className="my-auto py-8 flex flex-col items-center justify-center">
                        <div
                          style={{ backgroundColor: themeModeSettings.cardBg, color: themeModeSettings.cardText }}
                          className="w-full max-w-md border-[3px] border-black p-6 sm:p-8 shadow-[6px_6px_0px_#000] flex flex-col items-center text-center gap-4"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 32 32"
                            className="w-14 h-14 flex-shrink-0"
                            aria-hidden="true"
                          >
                            <rect x="5" y="5" width="24" height="24" rx="3" fill="#000000" />
                            <rect x="2" y="2" width="24" height="24" rx="3" fill="#FFE800" stroke="#000000" strokeWidth="2.5" />
                            <path d="M7 9 L21 9" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
                            <path d="M7 15 L17 15" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
                            <path d="M7 21 L13 21" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
                          </svg>
                          <div className="flex flex-col gap-1.5">
                            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                              NO NOTES YET
                            </h2>
                            <p className="text-xs sm:text-sm font-mono opacity-75 leading-relaxed">
                              Everything you write stays locally on your device. Tap below to start a new note.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={createNewNote}
                            style={{ backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }}
                            className={`w-full ${actionBtn} py-3.5 text-base sm:text-lg mt-1`}
                          >
                            <Plus size={20} /> CREATE NEW
                          </button>
                        </div>
                        <div className="w-full max-w-md mt-4">
                          <PWAInstallButton themeModeSettings={themeModeSettings} variant="sidebar" />
                        </div>
                      </div>
                    ) : isRearranging ? (
                      <Reorder.Group
                        axis="y"
                        values={notesList}
                        onReorder={setNotesList}
                        className="w-full max-w-3xl mx-auto flex flex-col gap-3"
                      >
                        {notesList.map((note, idx) => (
                          <SortableNoteItem
                            key={note.id}
                            note={note}
                            index={idx}
                            totalCount={notesList.length}
                            isActive={activeNoteId === note.id}
                            themeModeSettings={themeModeSettings}
                            funkyTransition={funkyTransition}
                            funkyShadow={funkyShadow}
                            getNotePreviewText={getNotePreviewText}
                            onMoveUp={() => moveNote(idx, 'up')}
                            onMoveDown={() => moveNote(idx, 'down')}
                          />
                        ))}
                      </Reorder.Group>
                    ) : filteredNotes.length === 0 ? (
                      <div 
                        style={{ backgroundColor: themeModeSettings.cardBg, color: '#ef4444' }}
                        className={`w-full max-w-md mx-auto my-auto p-6 border-[3px] border-black text-center font-black ${funkyShadow}`}
                      >
                        <p className="text-sm tracking-wide uppercase">NO NOTES FOUND</p>
                        <p className="text-[10px] opacity-60 font-mono mt-1">TRY ANOTHER QUERY</p>
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                          {filteredNotes.map(note => {
                            const isLastOpened = activeNoteId === note.id;
                            return (
                              <div
                                key={note.id}
                                onClick={() => openNote(note.id)}
                                style={{ backgroundColor: themeModeSettings.cardBg, color: themeModeSettings.cardText }}
                                className={`text-left px-4 py-3.5 sm:p-5 sm:min-h-[156px] flex flex-row sm:flex-col items-center sm:items-stretch justify-between gap-3 ${funkyTransition} cursor-pointer group border-[3px] border-black shadow-[4px_4px_0px_#000] [@media(hover:hover)]:hover:shadow-[2px_2px_0px_#000] [@media(hover:hover)]:hover:translate-x-[2px] [@media(hover:hover)]:hover:translate-y-[2px] active:shadow-none active:translate-x-[3px] active:translate-y-[3px]`}
                              >
                                <div className="flex flex-col gap-1 sm:gap-2 flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-2 min-w-0">
                                    <div className="flex items-center gap-2 min-w-0">
                                      {isLastOpened && (
                                        <span
                                          style={{ backgroundColor: themeModeSettings.activeNoteBg }}
                                          className="w-2.5 h-2.5 border-[2px] border-black flex-shrink-0"
                                          title="Recent"
                                        />
                                      )}
                                      <span className="font-black truncate text-base sm:text-lg uppercase leading-tight">
                                        {note.title || 'UNTITLED'}
                                      </span>
                                    </div>
                                    <button 
                                      onClick={(e) => handleDeleteNote(e, note.id)} 
                                      className="hidden sm:flex flex-shrink-0 w-7 h-7 cursor-pointer items-center justify-center rounded-sm opacity-45 hover:opacity-100 hover:text-[#ff5555] transition-opacity duration-100 select-none"
                                      title="Delete note"
                                      aria-label="Delete note"
                                    >
                                      <X size={17} className="stroke-[2.5]" />
                                    </button>
                                  </div>

                                  <div className="flex sm:flex-col items-baseline sm:items-stretch gap-2 sm:gap-1 min-w-0 text-xs sm:text-sm font-mono sm:flex-1">
                                    <span className="sm:hidden font-black opacity-75 flex-shrink-0 text-[11px]">
                                      {formatNoteDate(note.updatedAt)}
                                    </span>
                                    <span className="opacity-65 truncate sm:whitespace-normal sm:line-clamp-3 sm:leading-relaxed">
                                      {getNotePreviewText(note.content)}
                                    </span>
                                  </div>
                                </div>

                                <div className="hidden sm:flex items-center justify-between pt-2.5 mt-1 border-t-2 border-black/15 text-[11px] font-mono">
                                  <span className="font-black opacity-75">
                                    {formatNoteDate(note.updatedAt)}
                                  </span>
                                  <span className="font-black uppercase tracking-wider opacity-0 group-hover:opacity-75 transition-opacity">
                                    OPEN →
                                  </span>
                                </div>

                                <button 
                                  onClick={(e) => handleDeleteNote(e, note.id)} 
                                  className="sm:hidden flex-shrink-0 w-9 h-9 cursor-pointer flex items-center justify-center rounded-sm opacity-65 transition-opacity duration-100 select-none touch-manipulation"
                                  title="Delete note"
                                  aria-label="Delete note"
                                >
                                  <X size={19} className="stroke-[2.5]" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                        <div className="pt-2 max-w-md">
                          <PWAInstallButton themeModeSettings={themeModeSettings} variant="sidebar" />
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Apple-Notes-Style Bottom Bar (Mobile Only — holds Theme, Rearrange, Quick Toggles & NEW) */}
                <div
                  style={{
                    backgroundColor: themeModeSettings.sidebarBg,
                    paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 8px)',
                  }}
                  className="sm:hidden border-t-[2.5px] border-black px-4 pt-2 flex items-center justify-between gap-2 flex-shrink-0 touch-none overscroll-none"
                >
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (keySoundsEnabled) playKeySound('Space', keySoundProfile, keySoundVolume);
                        setIsDarkMode(prev => !prev);
                      }}
                      style={{ backgroundColor: themeModeSettings.cardBg, color: themeModeSettings.cardText }}
                      className="w-8 h-8 flex items-center justify-center border-[2.5px] border-black shadow-[2px_2px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-transform cursor-pointer touch-manipulation"
                      title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                      aria-label="Toggle theme"
                    >
                      {isDarkMode ? <Sun size={14} /> : <Moon size={14} />}
                    </button>

                    {notesList.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setIsRearranging(p => !p);
                          if (keySoundsEnabled) playKeySound('Space', keySoundProfile, keySoundVolume);
                        }}
                        style={isRearranging
                          ? { backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }
                          : { backgroundColor: themeModeSettings.cardBg, color: themeModeSettings.cardText }
                        }
                        className="w-8 h-8 flex items-center justify-center border-[2.5px] border-black shadow-[2px_2px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-transform cursor-pointer touch-manipulation"
                        title={isRearranging ? "Done Rearranging" : "Rearrange Notes"}
                        aria-label={isRearranging ? "Done rearranging notes" : "Rearrange notes"}
                      >
                        {isRearranging ? <Check size={14} /> : <ArrowUpDown size={14} />}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setFocusMode(p => !p);
                        if (keySoundsEnabled) playKeySound('Space', keySoundProfile, keySoundVolume);
                      }}
                      style={focusMode
                        ? { backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }
                        : { backgroundColor: themeModeSettings.cardBg, color: themeModeSettings.cardText }
                      }
                      className="w-8 h-8 flex items-center justify-center border-[2.5px] border-black shadow-[2px_2px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-transform cursor-pointer touch-manipulation"
                      title={focusMode ? "Focus Mode: ON" : "Focus Mode: OFF"}
                      aria-label="Toggle focus mode"
                    >
                      {focusMode ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => setKeySoundsEnabled(p => !p)}
                      style={keySoundsEnabled
                        ? { backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }
                        : { backgroundColor: themeModeSettings.cardBg, color: themeModeSettings.cardText }
                      }
                      className="w-8 h-8 flex items-center justify-center border-[2.5px] border-black shadow-[2px_2px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-transform cursor-pointer touch-manipulation"
                      title={keySoundsEnabled ? "Typing Sounds: ON" : "Typing Sounds: OFF"}
                      aria-label="Toggle typing sounds"
                    >
                      {keySoundsEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowStatusBar(p => !p);
                        if (keySoundsEnabled) playKeySound('Space', keySoundProfile, keySoundVolume);
                      }}
                      style={showStatusBar
                        ? { backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }
                        : { backgroundColor: themeModeSettings.cardBg, color: themeModeSettings.cardText }
                      }
                      className="w-8 h-8 flex items-center justify-center border-[2.5px] border-black shadow-[2px_2px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-transform cursor-pointer touch-manipulation"
                      title={showStatusBar ? "Stats Bar: ON" : "Stats Bar: OFF"}
                      aria-label="Toggle stats bar"
                    >
                      <Info size={14} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={createNewNote}
                    style={{ backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }}
                    className="h-8 flex items-center gap-1 px-3 font-black text-[11px] uppercase border-[2.5px] border-black shadow-[2px_2px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-transform cursor-pointer flex-shrink-0 touch-manipulation"
                    title="Create new note"
                  >
                    <Edit3 size={13} />
                    <span>NEW</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        </div>
      </motion.div>

      {/* SCREEN 2: Note Editor View (slides smoothly over First Page) */}
      <motion.div
        style={{
          x: editorX,
          backgroundImage: showGridBg ? `radial-gradient(${themeModeSettings.text}10 3px, transparent 3px)` : 'none',
          backgroundSize: '32px 32px',
          backgroundColor: themeModeSettings.bg,
          color: themeModeSettings.text,
          pointerEvents: (activeScreen === 'editor' || isSwipingBack) ? 'auto' : 'none',
        }}
        aria-hidden={activeScreen !== 'editor'}
        className="absolute inset-0 flex flex-col min-h-0 min-w-0 z-20 will-change-transform border-l-[3px] border-black"
      >
        {/* Top Navbar */}
        <nav 
          style={{
            paddingTop: hideNavInFocusMode ? 0 : 'calc(env(safe-area-inset-top, 0px) + 12px)',
            paddingLeft: 'calc(env(safe-area-inset-left, 0px) + 16px)',
            paddingRight: 'calc(env(safe-area-inset-right, 0px) + 16px)'
          }}
          className={`w-full flex flex-row ${focusMode ? 'justify-start' : 'justify-between'} items-center gap-2 sm:gap-6 font-bold text-sm tracking-wide relative z-20 flex-shrink-0 transition-opacity duration-200 select-none ${
            hideNavInFocusMode
              ? 'h-0 overflow-hidden opacity-0 pointer-events-none'
              : focusMode
                ? 'focus-mode-nav-hidden opacity-0 hover:opacity-100 focus-within:opacity-100'
                : 'opacity-100'
          }`}
        >
          {focusMode ? (
            <div className="flex flex-row justify-start items-center flex-shrink-0">
              {!hideNavInFocusMode && (
                <button
                  type="button"
                  style={{ backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }}
                  onClick={goBackToList}
                  className={`${actionBtn}`}
                  title="Back to Notes"
                  aria-label="Back to Notes"
                >
                  <ArrowLeft size={18} className="flex-shrink-0" />
                  <span className="hidden sm:inline">NOTES</span>
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="flex sm:flex-1 justify-start gap-4 items-center flex-shrink-0">
                <button
                  type="button"
                  style={{ backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }}
                  onClick={goBackToList}
                  className={`${actionBtn}`}
                  title="Back to Notes"
                  aria-label="Back to Notes"
                >
                  <ArrowLeft className="w-4 h-4 sm:w-[18px] sm:h-[18px] flex-shrink-0" />
                  <span>NOTES</span>
                </button>
              </div>
              
              <div className="hidden sm:flex justify-center flex-shrink-0 h-[46px]">
                <AnimatePresence>
                  {showClock && (() => {
                    const { hoursStr, minutesStr, ampm } = formatClockTime(time);
                    return (
                      <motion.div
                        key="clock-display"
                        initial={{ opacity: 0, scale: 0.9, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: -10 }}
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        style={{ backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }}
                        className={`flex flex-shrink-0 items-center px-4 border-[3px] border-black rounded-sm shadow-[3px_3px_0px_#000] select-none h-full text-base sm:text-lg font-black uppercase ${
                          fontPreference === 'mono' ? 'font-mono tracking-widest' :
                          fontPreference === 'serif' ? 'font-serif tracking-normal' :
                          'font-sans tracking-wide'
                        }`}
                      >
                        <span>{hoursStr}</span>
                        <span className={`mx-0.5 transition-opacity duration-200 ${time.getSeconds() % 2 === 0 ? 'opacity-100' : 'opacity-20'}`}>:</span>
                        <span>{minutesStr}</span>
                        <span className="ml-2 text-xs font-black opacity-80">{ampm}</span>
                      </motion.div>
                    );
                  })()}
                </AnimatePresence>
              </div>
              
              <div className="flex sm:flex-1 flex-row justify-end items-center gap-1.5 sm:gap-4 flex-shrink-0">
                <AnimatePresence>
                  {editor && !editor.isDestroyed && canUndo && (
                    <motion.button
                      key="undo-btn"
                      initial={{ opacity: 0, scale: 0.85, x: 8 }}
                      animate={{ opacity: 1, scale: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.85, x: 8 }}
                      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                      style={{ backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }}
                      onClick={() => editor.chain().focus().undo().run()}
                      className={`${actionBtn}`}
                      title="Undo"
                      aria-label="Undo"
                    >
                      <Undo className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                    </motion.button>
                  )}
                </AnimatePresence>
     
                <AnimatePresence>
                  {editor && !editor.isDestroyed && canRedo && (
                    <motion.button
                      key="redo-btn"
                      initial={{ opacity: 0, scale: 0.85, x: 8 }}
                      animate={{ opacity: 1, scale: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.85, x: 8 }}
                      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                      style={{ backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }}
                      onClick={() => editor.chain().focus().redo().run()}
                      className={`${actionBtn}`}
                      title="Redo"
                      aria-label="Redo"
                    >
                      <Redo className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                    </motion.button>
                  )}
                </AnimatePresence>
     
                <button
                  style={{ backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }}
                  onClick={exportNoteAsTxt}
                  className={`${actionBtn}`}
                  title={isMobile || isTouchDevice ? "Export or share note" : "Save current note to device as TXT file"}
                  aria-label="Export note"
                >
                  <Download className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                </button>
     
                <button
                  style={{ backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }}
                  onClick={toggleFullscreen}
                  className={`${actionBtn}`}
                  title={isFullscreen || (isMobile && focusMode) ? "Exit fullscreen" : "Fullscreen shortcut"}
                  aria-label="Toggle fullscreen"
                >
                  {isFullscreen || (isMobile && focusMode) ? (
                    <Minimize2 className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  ) : (
                    <Maximize className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  )}
                </button>
              </div>
            </>
          )}
        </nav>
 
        {/* Main Text Area */}
        <main 
          style={hideNavInFocusMode ? { paddingTop: 'calc(env(safe-area-inset-top, 0px) + 16px)' } : undefined}
          className={`flex-1 min-h-0 w-full pb-16 pt-4 sm:pt-8 z-10 mx-auto overflow-y-auto overscroll-y-contain touch-pan-y custom-scrollbar flex flex-col items-center editor-wrap-${fontPreference}`}
        >
          <div className="w-full max-w-[1600px] px-4 sm:px-12 md:px-20 lg:px-32 xl:px-48 mb-3 sm:mb-4 flex-shrink-0">
            <input
               value={activeNote.title}
               onChange={(e) => updateActiveNote({ title: e.target.value })}
               onKeyDown={(e) => {
                 playClick(e.key);
               }}
               placeholder="ENTER TITLE..."
               className={`title-input-field w-full bg-transparent border-b-[4px] sm:border-b-[6px] text-3xl sm:text-6xl md:text-7xl lg:text-8xl font-black pb-3 sm:pb-4 pr-2 focus:ring-0 focus:outline-none placeholder:opacity-20 uppercase tracking-tighter text-inherit border-current`}
               spellCheck={false}
            />
          </div>

          <div ref={editorRelativeContainerRef} className="w-full max-w-[1600px] flex-1 flex-shrink-0 relative">
            {editor && !editor.isDestroyed && (
              <>
                {/* Bubble Menu for Dividers */}
                <BubbleMenu 
                  editor={editor} 
                  shouldShow={({ state }) => {
                    if (state.selection && 'node' in state.selection) {
                      const nodeSel = state.selection as any;
                      return !!(nodeSel.node && nodeSel.node.type.name === 'horizontalRule');
                    }
                    return false;
                  }}
                  style={{
                    backgroundColor: themeModeSettings.cardBg,
                    color: themeModeSettings.cardText
                  }}
                  className={`flex gap-1 p-2 rounded-lg z-50 border-[3px] border-black shadow-[4px_4px_0px_#000]`}
                >
                  <button
                    onClick={() => {
                      editor.chain().focus().deleteSelection().run();
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded hover:bg-red-500/20 text-red-500 dark:text-red-400 font-extrabold uppercase font-mono text-[11px]"
                    title="Delete Selected Divider"
                  >
                    <Trash2 size={16} />
                    <span>Delete Selected Divider</span>
                  </button>
              </BubbleMenu>

              {/* Bubble Menu for Text Formatting (appears on hold / text selection) */}
              <BubbleMenu 
                editor={editor} 
                shouldShow={({ state }) => {
                  if (state.selection && 'node' in state.selection) {
                    const nodeSel = state.selection as any;
                    if (nodeSel.node && nodeSel.node.type.name === 'horizontalRule') {
                      return false;
                    }
                  }
                  return !state.selection.empty;
                }}
                data-no-swipe="true"
                style={{
                  backgroundColor: themeModeSettings.cardBg,
                  color: themeModeSettings.cardText
                }}
                className={`flex gap-1 p-1.5 sm:p-2 rounded-lg z-50 border-[3px] border-black shadow-[4px_4px_0px_#000] max-w-[calc(100vw-24px)] overflow-x-auto touch-pan-x no-scrollbar`}
              >
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor.chain().focus().toggleBold().run()}
                  style={editor.isActive('bold') ? { backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText } : { color: themeModeSettings.cardText }}
                  className={`p-2 rounded flex-shrink-0 active:scale-95 transition-transform [@media(hover:hover)]:hover:bg-black/10 dark:[@media(hover:hover)]:hover:bg-white/10`}
                  title="Bold"
                >
                  <Bold size={16} />
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor.chain().focus().toggleItalic().run()}
                  style={editor.isActive('italic') ? { backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText } : { color: themeModeSettings.cardText }}
                  className={`p-2 rounded flex-shrink-0 active:scale-95 transition-transform [@media(hover:hover)]:hover:bg-black/10 dark:[@media(hover:hover)]:hover:bg-white/10`}
                  title="Italic"
                >
                  <Italic size={16} />
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor.chain().focus().toggleUnderline().run()}
                  style={editor.isActive('underline') ? { backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText } : { color: themeModeSettings.cardText }}
                  className={`p-2 rounded flex-shrink-0 active:scale-95 transition-transform [@media(hover:hover)]:hover:bg-black/10 dark:[@media(hover:hover)]:hover:bg-white/10`}
                  title="Underline"
                >
                  <UnderlineIcon size={16} />
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor.chain().focus().toggleStrike().run()}
                  style={editor.isActive('strike') ? { backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText } : { color: themeModeSettings.cardText }}
                  className={`p-2 rounded flex-shrink-0 active:scale-95 transition-transform [@media(hover:hover)]:hover:bg-black/10 dark:[@media(hover:hover)]:hover:bg-white/10`}
                  title="Strikethrough"
                >
                  <Strikethrough size={16} />
                </button>
                <div style={{ backgroundColor: themeModeSettings.cardText + '25' }} className="w-px h-6 my-auto mx-1 flex-shrink-0" />
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor.chain().focus().setParagraph().run()}
                  style={editor.isActive('paragraph') ? { backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText } : { color: themeModeSettings.cardText }}
                  className={`p-2 rounded flex-shrink-0 active:scale-95 transition-transform [@media(hover:hover)]:hover:bg-black/10 dark:[@media(hover:hover)]:hover:bg-white/10`}
                  title="Body text (Paragraph)"
                >
                  <Type size={16} />
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                  style={editor.isActive('heading', { level: 1 }) ? { backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText } : { color: themeModeSettings.cardText }}
                  className={`p-2 rounded flex-shrink-0 active:scale-95 transition-transform [@media(hover:hover)]:hover:bg-black/10 dark:[@media(hover:hover)]:hover:bg-white/10`}
                  title="Heading 1"
                >
                  <Heading1 size={16} />
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                  style={editor.isActive('heading', { level: 2 }) ? { backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText } : { color: themeModeSettings.cardText }}
                  className={`p-2 rounded flex-shrink-0 active:scale-95 transition-transform [@media(hover:hover)]:hover:bg-black/10 dark:[@media(hover:hover)]:hover:bg-white/10`}
                  title="Heading 2"
                >
                  <Heading2 size={16} />
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                  style={editor.isActive('heading', { level: 3 }) ? { backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText } : { color: themeModeSettings.cardText }}
                  className={`p-2 rounded flex-shrink-0 active:scale-95 transition-transform [@media(hover:hover)]:hover:bg-black/10 dark:[@media(hover:hover)]:hover:bg-white/10`}
                  title="Heading 3"
                >
                  <Heading3 size={16} />
                </button>
                <div style={{ backgroundColor: themeModeSettings.cardText + '25' }} className="w-px h-6 my-auto mx-1 flex-shrink-0" />
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor.chain().focus().toggleBulletList().run()}
                  style={editor.isActive('bulletList') ? { backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText } : { color: themeModeSettings.cardText }}
                  className={`p-2 rounded flex-shrink-0 active:scale-95 transition-transform [@media(hover:hover)]:hover:bg-black/10 dark:[@media(hover:hover)]:hover:bg-white/10`}
                  title="Bullet List"
                >
                  <List size={16} />
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor.chain().focus().toggleOrderedList().run()}
                  style={editor.isActive('orderedList') ? { backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText } : { color: themeModeSettings.cardText }}
                  className={`p-2 rounded flex-shrink-0 active:scale-95 transition-transform [@media(hover:hover)]:hover:bg-black/10 dark:[@media(hover:hover)]:hover:bg-white/10`}
                  title="Ordered List"
                >
                  <ListOrdered size={16} />
                </button>
                <div style={{ backgroundColor: themeModeSettings.cardText + '25' }} className="w-px h-6 my-auto mx-1 flex-shrink-0" />
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor.chain().focus().toggleBlockquote().run()}
                  style={editor.isActive('blockquote') ? { backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText } : { color: themeModeSettings.cardText }}
                  className={`p-2 rounded flex-shrink-0 active:scale-95 transition-transform [@media(hover:hover)]:hover:bg-black/10 dark:[@media(hover:hover)]:hover:bg-white/10`}
                  title="Blockquote"
                >
                  <Quote size={16} />
                </button>
                <div style={{ backgroundColor: themeModeSettings.cardText + '25' }} className="w-px h-6 my-auto mx-1 flex-shrink-0" />
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor.chain().focus().deleteSelection().run()}
                  className="p-2 rounded flex-shrink-0 active:scale-95 transition-transform [@media(hover:hover)]:hover:bg-red-500/20 text-red-500 dark:text-red-400"
                  title="Delete Selection"
                >
                  <Trash2 size={16} />
                </button>
              </BubbleMenu>
              </>
            )}
            {editor && !editor.isDestroyed && <EditorContent editor={editor} />}
          </div>
        </main>
        
        <AnimatePresence>
          {activeScreen === 'editor' && showStatusBar && !focusMode && !isKeyboardOpen && (
            <motion.div
              key="status-bar"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              style={{
                bottom: isMobile 
                  ? 'calc(env(safe-area-inset-bottom, 0px) + 12px)' 
                  : 'calc(env(safe-area-inset-bottom, 0px) + 16px)',
                right: isMobile
                  ? 'calc(env(safe-area-inset-right, 0px) + 12px)'
                  : 'calc(env(safe-area-inset-right, 0px) + 16px)',
                backgroundColor: themeModeSettings.cardBg,
                color: themeModeSettings.cardText
              }}
              className={`fixed z-40 border-[3px] border-black ${funkyShadow} px-2.5 py-1 sm:px-4 sm:py-2 font-mono text-[10px] sm:text-xs font-black flex items-center gap-2 sm:gap-4 select-none`}
            >
              <span>{words} WORDS</span>
              <div className="w-1 h-3 bg-black/40" />
              <span>{chars} CHARS</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Custom Context Menu */}
        <AnimatePresence>
          {contextMenu && contextMenu.visible && (() => {
            const selection = getSelectionStats();
            const isRightHalf = contextMenu.x > window.innerWidth / 2;
            const isBottomHalf = contextMenu.y > window.innerHeight / 2;
            
            const positionStyle: React.CSSProperties = {
              position: 'fixed',
              zIndex: 9999,
              ...(isRightHalf 
                ? { right: window.innerWidth - contextMenu.x } 
                : { left: contextMenu.x }),
              ...(isBottomHalf 
                ? { bottom: window.innerHeight - contextMenu.y } 
                : { top: contextMenu.y }),
              maxHeight: isBottomHalf
                ? `min(540px, calc(${contextMenu.y}px - 15px))`
                : `min(540px, calc(${window.innerHeight - contextMenu.y}px - 15px))`
            };

            return (
              <motion.div
                ref={contextMenuRef}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 380, damping: 28, mass: 0.8 }}
                style={{
                  ...positionStyle,
                  backgroundColor: themeModeSettings.cardBg,
                  color: themeModeSettings.cardText
                }}
                className="w-[220px] border-[3px] border-black shadow-[4px_4px_0px_#000] font-sans text-xs overflow-y-auto custom-scrollbar p-1 flex flex-col select-none"
              >
                {/* Note Quick Control Section */}
                <div className="px-2 py-1.5 text-[10px] font-mono tracking-widest font-black uppercase opacity-50 border-b-2 border-black/10 dark:border-white/10 mb-1 select-none">
                  Note Actions
                </div>

                <button
                  onClick={() => {
                    createNewNote();
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-2.5 py-1.5 context-menu-item font-extrabold uppercase flex items-center justify-between transition-all duration-75 text-inherit cursor-pointer"
                >
                  <span className="flex items-center gap-2"><Plus size={14} /> Create New</span>
                </button>

                <button
                  onClick={() => {
                    exportNoteAsTxt();
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-2.5 py-1.5 context-menu-item font-extrabold uppercase flex items-center justify-between transition-all duration-75 text-inherit cursor-pointer"
                >
                  <span className="flex items-center gap-2"><Download size={14} /> Export (.txt)</span>
                </button>

                <button
                  onClick={() => {
                    triggerDeleteNote(activeNoteId);
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-2.5 py-1.5 context-menu-delete-item font-extrabold uppercase flex items-center justify-between transition-all duration-75 cursor-pointer"
                >
                  <span className="flex items-center gap-2"><Trash2 size={14} /> Delete Note</span>
                </button>

                {/* Clipboard Actions */}
                <div className="px-2 py-1.5 text-[10px] font-mono tracking-widest font-black uppercase opacity-50 border-t-2 border-b-2 border-black/10 dark:border-white/10 my-1 select-none">
                  Clipboard
                </div>

                <button
                  disabled={!editor || editor.isDestroyed || !selection.hasSelection}
                  onClick={async () => {
                    if (!editor || editor.isDestroyed) return;
                    const { from, to } = editor.state.selection;
                    if (from === to) return;
                    const selectedText = editor.state.doc.textBetween(from, to, ' ');
                    try {
                      await navigator.clipboard.writeText(selectedText);
                    } catch (err) {
                      console.error("Copy failed: ", err);
                    }
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-2.5 py-1.5 context-menu-item font-extrabold uppercase flex items-center justify-between transition-all duration-75 text-inherit cursor-pointer disabled:opacity-30"
                >
                  <span className="flex items-center gap-2"><Copy size={14} /> Copy</span>
                </button>

                <button
                  disabled={!editor || editor.isDestroyed}
                  onClick={async () => {
                    if (!editor || editor.isDestroyed) return;
                    try {
                      const text = await navigator.clipboard.readText();
                      editor.chain().focus().insertContent(text).run();
                    } catch (err) {
                      console.error("Paste failed: ", err);
                    }
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-2.5 py-1.5 context-menu-item font-extrabold uppercase flex items-center justify-between transition-all duration-75 text-inherit cursor-pointer disabled:opacity-30"
                >
                  <span className="flex items-center gap-2"><Clipboard size={14} /> Paste</span>
                </button>

                {/* Insertion & Snippets Section */}
                <div className="px-2 py-1.5 text-[10px] font-mono tracking-widest font-black uppercase opacity-50 border-t-2 border-b-2 border-black/10 dark:border-white/10 my-1 select-none">
                  Snippets & Inserts
                </div>

                <button
                  disabled={!editor}
                  onClick={() => insertTimestamp()}
                  className="w-full text-left px-2.5 py-1.5 context-menu-item font-extrabold uppercase flex items-center justify-between transition-all duration-75 text-inherit cursor-pointer disabled:opacity-30"
                >
                  <span className="flex items-center gap-2">
                    <Clock size={14} />
                    <span>Insert Timestamp</span>
                  </span>
                </button>

                <button
                  disabled={!editor}
                  onClick={() => insertHorizontalLine()}
                  className="w-full text-left px-2.5 py-1.5 context-menu-item font-extrabold uppercase flex items-center justify-between transition-all duration-75 text-inherit cursor-pointer disabled:opacity-30"
                >
                  <span className="flex items-center gap-2">
                    <Minus size={14} />
                    <span>Insert Line Rule</span>
                  </span>
                </button>



                {/* Appearance Section */}
                <div className="px-2 py-1.5 text-[10px] font-mono tracking-widest font-black uppercase opacity-50 border-t-2 border-b-2 border-black/10 dark:border-white/10 my-1 select-none">
                  View & Mode
                </div>

                <button
                  onClick={() => {
                    setFocusMode(p => !p);
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-2.5 py-1.5 context-menu-item font-extrabold uppercase flex items-center justify-between transition-all duration-75 text-inherit cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    {focusMode ? <Eye size={14} /> : <EyeOff size={14} />} 
                    <span>Focus Mode</span>
                  </span>
                  {focusMode && <Check size={12} />}
                </button>

                <button
                  onClick={() => {
                    setIsDarkMode(p => !p);
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-2.5 py-1.5 context-menu-item font-extrabold uppercase flex items-center justify-between transition-all duration-75 text-inherit cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    {isDarkMode ? <Sun size={14} /> : <Moon size={14} />}
                    <span>Dark Mode</span>
                  </span>
                  {isDarkMode && <Check size={12} />}
                </button>

                <button
                  onClick={() => {
                    setShowClock(p => !p);
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-2.5 py-1.5 context-menu-item font-extrabold uppercase flex items-center justify-between transition-all duration-75 text-inherit cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Maximize size={14} />
                    <span>Clock Widget</span>
                  </span>
                  {showClock && <Check size={12} />}
                </button>

                <button
                  onClick={() => {
                    setShowStatusBar(p => !p);
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-2.5 py-1.5 context-menu-item font-extrabold uppercase flex items-center justify-between transition-all duration-75 text-inherit cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Info size={14} />
                    <span>Stats Panel</span>
                  </span>
                  {showStatusBar && <Check size={12} />}
                </button>

                {/* Selection Stats Strip (Only visible if there is selected text) */}
                {selection.hasSelection && (
                  <div className="border-t-2 border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 py-1.5 px-2 mt-1 -mx-1 -mb-1 select-none flex items-center justify-between font-mono text-[9px] text-black/70 dark:text-white/70">
                    <span className="font-bold">SELECTION STATS:</span>
                    <span>{selection.words}W | {selection.chars}C</span>
                  </div>
                )}
              </motion.div>
            );
          })()}
        </AnimatePresence>
      </motion.div>

      {/* Export Slide-Out Drawer (Slides in from right side on swipe or mobile Export tap) */}
      <motion.div
        style={{
          opacity: exportBackdropOpacity,
          pointerEvents: isExportOpen ? 'auto' : 'none',
        }}
        onClick={() => setIsExportOpen(false)}
        aria-hidden={!isExportOpen}
        className="fixed inset-0 bg-black/50 z-40"
      />
      <motion.aside
        style={{
          x: exportX,
          width: `${exportDrawerWidth}px`,
          backgroundColor: themeModeSettings.sidebarBg,
          color: themeModeSettings.text,
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + 16px)',
          paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)',
          paddingRight: 'calc(env(safe-area-inset-right, 0px) + 16px)',
          pointerEvents: (isExportOpen || isSwipingExport) ? 'auto' : 'none',
        }}
        aria-hidden={!isExportOpen && !isSwipingExport}
        className="fixed top-0 right-0 bottom-0 z-50 pl-4 border-l-[3px] border-black shadow-[-6px_0px_0px_rgba(0,0,0,0.2)] flex flex-col justify-between gap-4 will-change-transform select-none"
      >
        <div className="flex flex-col gap-4 min-h-0 flex-1">
          <div className="flex items-center justify-between border-b-[3px] border-black pb-3 flex-shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                style={{ backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }}
                className="w-9 h-9 border-[3px] border-black rounded-sm flex items-center justify-center flex-shrink-0 shadow-[2px_2px_0px_#000]"
              >
                <Download size={18} />
              </div>
              <div className="flex flex-col min-w-0">
                <h2 className="text-base font-black uppercase tracking-wider leading-tight truncate">
                  Export Note
                </h2>
                <span className="text-[10px] font-mono opacity-65 uppercase truncate">
                  {getNoteExportPayload().safeFilename}.txt
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsExportOpen(false)}
              style={{ backgroundColor: themeModeSettings.cardBg, color: themeModeSettings.cardText }}
              className="p-2 border-[3px] border-black shadow-[2px_2px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-transform cursor-pointer flex-shrink-0"
              aria-label="Close export drawer"
            >
              <X size={16} />
            </button>
          </div>

          {/* Note Preview */}
          <div
            style={{ backgroundColor: themeModeSettings.cardBg, color: themeModeSettings.cardText }}
            className="border-[3px] border-black p-3.5 shadow-[3px_3px_0px_#000] flex flex-col gap-1.5 flex-shrink-0"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-black uppercase text-sm truncate">
                {activeNote.title || 'UNTITLED'}
              </span>
              <span className="text-[10px] font-mono font-bold opacity-60 flex-shrink-0">
                {words}W • {chars}C
              </span>
            </div>
            <p className="text-xs font-mono opacity-70 line-clamp-3 break-words leading-relaxed select-text">
              {getNoteExportPayload().plainText}
            </p>
          </div>

          {exportFeedback && (
            <div
              style={{ backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }}
              className="border-[3px] border-black px-3 py-2 font-mono text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-[2px_2px_0px_#000] flex-shrink-0"
            >
              <Check size={14} />
              <span>{exportFeedback}</span>
            </div>
          )}

          {/* Export Actions */}
          <div className="flex flex-col gap-2.5 overflow-y-auto touch-pan-y pr-0.5 custom-scrollbar">
            <button
              type="button"
              onClick={() => void handleShareNote('txt')}
              style={{ backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }}
              className={`w-full ${actionBtn} !justify-start !py-3 text-xs sm:text-sm`}
            >
              <Share2 size={16} className="flex-shrink-0" />
              <div className="flex flex-col items-start text-left min-w-0">
                <span className="leading-tight">Share / Save to Files</span>
                <span className="text-[9px] font-mono opacity-75 font-bold normal-case">
                  iOS Files, AirDrop & Android Share
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => void handleDownloadNote('txt')}
              style={{ backgroundColor: themeModeSettings.cardBg, color: themeModeSettings.cardText }}
              className={`w-full ${actionBtn} !justify-start !py-3 text-xs sm:text-sm`}
            >
              <Download size={16} className="flex-shrink-0" />
              <div className="flex flex-col items-start text-left min-w-0">
                <span className="leading-tight">Download .TXT</span>
                <span className="text-[9px] font-mono opacity-65 font-bold normal-case">
                  Plain text file
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => void handleDownloadNote('md')}
              style={{ backgroundColor: themeModeSettings.cardBg, color: themeModeSettings.cardText }}
              className={`w-full ${actionBtn} !justify-start !py-3 text-xs sm:text-sm`}
            >
              <FileText size={16} className="flex-shrink-0" />
              <div className="flex flex-col items-start text-left min-w-0">
                <span className="leading-tight">Download .MD</span>
                <span className="text-[9px] font-mono opacity-65 font-bold normal-case">
                  Markdown with headings & lists
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => void handleCopyExportText()}
              style={{ backgroundColor: themeModeSettings.cardBg, color: themeModeSettings.cardText }}
              className={`w-full ${actionBtn} !justify-start !py-3 text-xs sm:text-sm`}
            >
              <Copy size={16} className="flex-shrink-0" />
              <div className="flex flex-col items-start text-left min-w-0">
                <span className="leading-tight">Copy All Text</span>
                <span className="text-[9px] font-mono opacity-65 font-bold normal-case">
                  Copy note to clipboard
                </span>
              </div>
            </button>
          </div>
        </div>

        <p className="text-[10px] font-mono opacity-55 uppercase text-center tracking-wider flex-shrink-0">
          Swipe right to close
        </p>
      </motion.aside>

      {/* Note Deletion Confirmation Modal (root-level so it works on both List & Editor screens) */}
      <AnimatePresence>
        {noteToDelete && (() => {
          const targetNote = notesList.find(n => n.id === noteToDelete);
          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="fixed inset-0 bg-black/60 sm:backdrop-blur-xs flex items-center justify-center z-[99999] p-4 font-sans select-none"
              onClick={() => setNoteToDelete(null)}
            >
              <motion.div
                initial={{ scale: 0.96, y: 10 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.96, y: 10 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                style={{ backgroundColor: themeModeSettings.cardBg, color: themeModeSettings.cardText }}
                className="w-full max-w-sm border-[3px] border-black p-5 sm:p-6 flex flex-col gap-4 cursor-default shadow-[6px_6px_0px_#000]"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between border-b-[3px] border-black pb-3">
                  <div className="flex items-center gap-3">
                    <div
                      style={{ backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }}
                      className="w-10 h-10 border-[3px] border-black rounded-sm flex items-center justify-center flex-shrink-0 shadow-[2px_2px_0px_#000]"
                    >
                      <Trash2 size={20} className="stroke-[2.5]" />
                    </div>
                    <div className="flex flex-col text-left">
                      <h3 className="text-base sm:text-lg font-black uppercase tracking-wider leading-tight">
                        Delete Note?
                      </h3>
                      <span className="text-[10px] font-mono font-bold opacity-65 uppercase">
                        Permanent Action
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNoteToDelete(null)}
                    style={{ backgroundColor: themeModeSettings.sidebarBg, color: themeModeSettings.text }}
                    className="p-1.5 border-[3px] border-black hover:opacity-85 transition-opacity cursor-pointer"
                    aria-label="Close delete confirmation"
                  >
                    <X size={16} />
                  </button>
                </div>

                {targetNote && (
                  <div
                    style={{ backgroundColor: themeModeSettings.sidebarBg, color: themeModeSettings.text }}
                    className="border-[3px] border-black px-3.5 py-2.5 text-left"
                  >
                    <div className="font-black uppercase truncate text-sm">
                      {targetNote.title || 'UNTITLED'}
                    </div>
                    <div className="font-mono text-[11px] opacity-70 truncate mt-0.5">
                      {getNotePreviewText(targetNote.content)}
                    </div>
                  </div>
                )}

                <p className="text-xs font-mono opacity-80 leading-relaxed text-left">
                  This note will be permanently removed from your device. This cannot be undone.
                </p>

                <div className="flex gap-3 justify-center pt-1">
                  <button
                    type="button"
                    onClick={() => setNoteToDelete(null)}
                    style={{ backgroundColor: themeModeSettings.sidebarBg, color: themeModeSettings.text }}
                    className={`flex-1 ${actionBtn} !py-2.5 text-xs`}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (noteToDelete) {
                        deleteNoteById(noteToDelete);
                        setNoteToDelete(null);
                      }
                    }}
                    style={{ backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }}
                    className={`flex-1 ${actionBtn} !py-2.5 text-xs`}
                  >
                    <Trash2 size={14} className="text-[#ff5555]" />
                    <span>Delete</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}
