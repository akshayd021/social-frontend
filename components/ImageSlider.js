import { useRef, useState, useEffect } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

export default function ImageSlider({ media = [] }) {
  const sliderRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [hover, setHover] = useState(false);
  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;

    const onScroll = () => {
      const children = Array.from(el.children);
      const center = el.getBoundingClientRect().left + el.clientWidth / 2;
      let nearest = 0;
      let nearestDist = Infinity;

      children.forEach((child, i) => {
        const rect = child.getBoundingClientRect();
        const dist = Math.abs(rect.left + rect.width / 2 - center);
        if (dist < nearestDist) {
          nearest = i;
          nearestDist = dist;
        }
      });

      setIndex(nearest);
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const slideTo = (i) => {
    const el = sliderRef.current;
    if (!el || i < 0 || i >= media.length) return;
    el.children[i]?.scrollIntoView({ behavior: "smooth", inline: "center" });
  };

  const next = () => slideTo(index + 1);
  const prev = () => slideTo(index - 1);

  return (
    <div
      className="w-full h-full relative"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div
        ref={sliderRef}
        className="w-full h-full flex overflow-x-auto snap-x snap-mandatory scrollbar-hide"
      >
        {media.map((m, i) => {
          const isVideo =
            m.type?.includes("video") ||
            m.url.endsWith(".mp4") ||
            m.type === "video";

          return (
            <div
              key={i}
              className="w-full h-full flex-shrink-0 snap-center flex items-center justify-center bg-gray-200"
            >
              {isVideo ? (
                <video
                  src={m.url}
                  className="max-h-full max-w-full object-contain"
                  autoPlay
                  muted
                  loop
                />
              ) : (
                <img
                  src={m.url}
                  className="max-h-full max-w-full object-contain"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Show arrows and dots based on hover */}
      {hover && (
        <>
          {index > 0 && (
            <button
              onClick={prev}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-2 z-30 rounded-full"
            >
              <FiChevronLeft size={20} />
            </button>
          )}

          {index < media.length - 1 && (
            <button
              onClick={next}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-30 bg-black/40 hover:bg-black/60 text-white p-2 rounded-full"
            >
              <FiChevronRight size={20} />
            </button>
          )}

          {/* Dots */}
          {media.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
              {media.map((_, i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full ${
                    i === index ? "bg-white" : "bg-white/40"
                  }`}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
