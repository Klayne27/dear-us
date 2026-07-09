import {
  Home,
  GitCommit,
  Image,
  LayoutGrid,
  Mail,
  Mic,
  Music,
  CalendarDays,
} from "lucide-react";

export const NAV_ITEMS = [
  { label: "Home", path: "/", description: "Wayne & Cha", icon: Home },
  {
    label: "Timeline",
    path: "/timeline",
    description: "Every milestone",
    icon: GitCommit,
  },
  {
    label: "Memories",
    path: "/memories",
    description: "Us",
    icon: Image,
  },
  {
    label: "Photo Booth",
    path: "/booth",
    description: "Four shots, endless keepsakes",
    icon: LayoutGrid,
  },
  {
    label: "Letters",
    path: "/letters",
    description: "Words for each other",
    icon: Mail,
  },
  {
    label: "Voice Notes",
    path: "/voice-notes",
    description: "Little sounds of us",
    icon: Mic,
  },
  {
    label: "Our Playlist",
    path: "/songs",
    description: "Our love's soundtrack",
    icon: Music,
  },
  {
    label: "Calendar",
    path: "/calendar",
    description: "Plans, together",
    icon: CalendarDays,
  },
];
