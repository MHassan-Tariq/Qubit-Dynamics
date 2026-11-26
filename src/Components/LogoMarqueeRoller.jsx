import React from "react";
import { useSite } from "../context/SiteContext.jsx";
import { Sparkles, Crown, Gem, HeartHandshake } from "lucide-react";

const LogoMarqueeRoller = () => {
  const { settings } = useSite();
  const logoSrc = settings.logoUrl || "/img/logo.png";
  const brandTitle = settings.brandName || "Khayal's Collection";

  // Repeating array for seamless infinite looping
  const items = [
    { type: "logo" },
    { type: "text", content: "SHAWLS COLLECTION", icon: Sparkles },
    { type: "logo" },
    { type: "text", content: "SILK SUITS COLLECTION", icon: Crown },
    { type: "logo" },
    { type: "text", content: "WINTER COLLECTION '26", icon: Gem },
    { type: "logo" },
    { type: "text", content: "SUMMER LUXURY LAWN", icon: HeartHandshake },
  ];

  // Duplicate items array to make the infinite CSS translation 100% seamless
  const marqueeItems = [...items, ...items, ...items, ...items];

  return (
    <section className="relative w-full overflow-hidden bg-neutral-900 text-white py-4 sm:py-5 border-y border-amber-500/30 shadow-inner">
      {/* Subtle Glow Overlay */}
      <div className="absolute inset-y-0 left-0 w-16 sm:w-32 bg-gradient-to-r from-neutral-900 to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-16 sm:w-32 bg-gradient-to-l from-neutral-900 to-transparent z-10 pointer-events-none" />

      <div className="flex w-full overflow-hidden select-none">
        <div className="animate-logo-marquee items-center gap-8 sm:gap-12 flex-nowrap">
          {marqueeItems.map((item, idx) => (
            <div key={idx} className="flex items-center gap-6 flex-shrink-0">
              {item.type === "logo" ? (
                <div className="flex items-center gap-3 bg-white/5 backdrop-blur-xs px-4 py-2 rounded-full border border-white/10 shadow-sm transition hover:scale-105">
                  <img
                    src={logoSrc}
                    alt={brandTitle}
                    className="h-7 sm:h-9 w-auto object-contain brightness-0 invert drop-shadow-md"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold tracking-[0.2em] text-amber-200/90 uppercase font-luxury">
                  {item.icon && <item.icon className="h-4 w-4 text-amber-400 animate-pulse" />}
                  <span>{item.content}</span>
                </div>
              )}

              {/* Decorative separator dot */}
              <span className="text-amber-500/50 text-xs">✦</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default LogoMarqueeRoller;
