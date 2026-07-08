import {
  Home,
  GitCommit,
  Image,
  LayoutGrid,
  Mail,
  Mic,
  Music,
  Sparkles,
} from "lucide-react";

export const NAV_ITEMS = [
  { label: "Home", path: "/", description: "Wayne & Cha", icon: Home },
  {
    label: "Timeline",
    path: "/timeline",
    description: "Every milestone, from the very first hello",
    icon: GitCommit,
  },
  {
    label: "Memories",
    path: "/memories",
    description: "Every photo, video, and voice we've collected",
    icon: Image,
  },
  {
    label: "Polaroid Wall",
    path: "/polaroid-wall",
    description: "Flip a polaroid to read the story behind it",
    icon: LayoutGrid,
  },
  {
    label: "Letters",
    path: "/letters",
    description: "Words we've written to each other",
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
    description: "The soundtrack to our love story",
    icon: Music,
  },
  {
    label: "Dreams",
    path: "/dreams",
    description: "Our bucket list of places and adventures",
    icon: Sparkles,
  },
];
