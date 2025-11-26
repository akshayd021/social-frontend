// components/FloatingHeart.js
import { motion } from "framer-motion";

export default function FloatingHeart({ x = 0, y = 0 }) {
  // x,y expected relative to the parent element (pixels). We'll position absolute.
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: [1, 1.6, 1.2, 1] }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9 }}
      style={{
        position: "absolute",
        left: x,
        top: y,
        pointerEvents: "none",
        transform: "translate(-50%, -50%)",
        zIndex: 40,
      }}
    >
      <svg width="90" height="90" viewBox="0 0 24 24" fill="red" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 21s-7.5-4.87-9.33-7.03C-0.12 9.88 3.26 4 8.5 6.5 10.03 7.39 12 9 12 9s1.97-1.61 3.5-2.5C20.74 4 24.12 9.88 21.33 13.97 19.5 16.13 12 21 12 21z"/>
      </svg>
    </motion.div>
  );
}
