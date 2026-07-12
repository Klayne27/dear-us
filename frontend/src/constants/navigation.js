import {
  Home,
  GitCommit,
  Heart,
  Mail,
  Mic,
  ListChecks,
  CalendarDays,
  Camera,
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
    label: "Us",
    path: "/us",
    description: "Memories & our soundtrack",
    icon: Heart,
  },
  {
    label: "Photo Booth",
    path: "/booth",
    description: "Four shots, endless keepsakes",
    icon: Camera,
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
    label: "Bucketlist",
    path: "/bucketlist",
    description: "Dreams we both said yes to",
    icon: ListChecks,
  },
  {
    label: "Calendar",
    path: "/calendar",
    description: "Plans, together",
    icon: CalendarDays,
  },
];
