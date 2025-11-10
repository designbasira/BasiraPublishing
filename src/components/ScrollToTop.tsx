import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowUp } from "lucide-react";

export function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      const scrolled = window.scrollY;
      console.log('Scroll position:', scrolled); // Debug
      if (scrolled > 300) {
        setIsVisible(true);
        console.log('ScrollToTop visible'); // Debug
      } else {
        setIsVisible(false);
        console.log('ScrollToTop hidden'); // Debug
      }
    };

    // Check initial position
    toggleVisibility();

    window.addEventListener("scroll", toggleVisibility, { passive: true });
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  console.log('ScrollToTop render, isVisible:', isVisible); // Debug

  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <motion.button
          key="scroll-to-top"
          initial={{ opacity: 0, scale: 0.5, y: 100 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: 100 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          onClick={scrollToTop}
          style={{
            position: 'fixed',
            bottom: '2rem',
            right: '2rem',
            zIndex: 99999
          }}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r from-[#d4af37] to-[#FFD700] shadow-[0_0_30px_rgba(212,175,55,0.6)] hover:shadow-[0_0_50px_rgba(212,175,55,0.9)] cursor-pointer border-2 border-[#FFD700]"
          whileHover={{ y: -5, scale: 1.15 }}
          whileTap={{ scale: 0.85 }}
          aria-label="Scroll to top"
        >
          <ArrowUp className="h-6 w-6 text-[#0A0A0F]" strokeWidth={3} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
