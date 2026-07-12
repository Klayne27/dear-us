import { useState } from "react";
import { motion } from "framer-motion";
import { Image as ImageIcon, Music } from "lucide-react";
import Memories from "./Memories.jsx";
import Songs from "./Songs.jsx";

// Memories + Playlist under one roof, switched with the same segmented
// control as the Calendar page. Both children keep their own state while
// mounted; switching tabs remounts them (queries stay cached).
const Us = () => {
  const [tab, setTab] = useState("memories");

  return (
    <div className="page-container">
      <div className="seg mb-6">
        {[
          { key: "memories", label: "Memories", icon: ImageIcon },
          { key: "playlist", label: "Playlist", icon: Music },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`seg-btn ${tab === key ? "seg-btn-active" : ""}`}
          >
            {tab === key && (
              <motion.span
                layoutId="us-tab-thumb"
                className="seg-thumb"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              <Icon className="w-4 h-4" /> {label}
            </span>
          </button>
        ))}
      </div>

      {tab === "memories" ? <Memories embedded /> : <Songs embedded />}
    </div>
  );
};

export default Us;
