import {
  Home, GitCommit, Image, LayoutGrid, MapPin, Mail, Mic, Music, Sparkles, Settings,
} from 'lucide-react';

export const NAV_ITEMS = [
  { label: 'Home', path: '/', icon: Home },
  { label: 'Timeline', path: '/timeline', icon: GitCommit },
  { label: 'Memories', path: '/memories', icon: Image },
  { label: 'Polaroid Wall', path: '/polaroid-wall', icon: LayoutGrid },
  { label: 'Map', path: '/map', icon: MapPin },
  { label: 'Letters', path: '/letters', icon: Mail },
  { label: 'Voice Notes', path: '/voice-notes', icon: Mic },
  { label: 'Songs', path: '/songs', icon: Music },
  { label: 'Dreams', path: '/dreams', icon: Sparkles },
  { label: 'Settings', path: '/settings', icon: Settings },
];
