import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

export default function GlassDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative inline-block">
      {/* Trigger Button */}
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-4 py-2 
                   rounded-xl bg-white/20 dark:bg-black/20 
                   border border-white/30 dark:border-white/10 
                   backdrop-blur-xl shadow-lg
                   text-sm text-black dark:text-white
                   transition-all hover:bg-white/30 dark:hover:bg-white/20"
      >
        Options  
        <ChevronDown className="w-4 h-4" />
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute left-0 mt-2 min-w-[180px] p-2
                       rounded-2xl bg-white/25 dark:bg-black/25 
                       backdrop-blur-2xl border border-white/30 
                       shadow-2xl z-40
                       glass-dropdown"
          >
            <div className="flex flex-col gap-1 text-sm text-black/80 dark:text-white/80">

              <button className="dropdown-item">Generate</button>
              <button className="dropdown-item">Edit Image</button>
              <button className="dropdown-item">History</button>
              <button className="dropdown-item">Settings</button>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
