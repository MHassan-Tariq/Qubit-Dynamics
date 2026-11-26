import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { fetchBanners } from "../utils/api.js";

const DEFAULT_SLIDES = [
  {
    id: 1,
    subtitle: "LUXURY EMBROIDERED CO-ORDS '26",
    title: "Timeless Elegance & Modern Craftsmanship",
    description: "Handcrafted pure lawn, intricate threadwork, and hand-embellished dupattas curated for the modern woman.",
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1600&auto=format&fit=crop",
    ctaText: "EXPLORE COLLECTION"
  },
  {
    id: 2,
    subtitle: "READY TO WEAR FESTIVE",
    title: "Sophisticated Velvet & Silk Silhouettes",
    description: "Stitched to perfection with premium tailoring, intricate gold zari, and contemporary cuts.",
    image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=1600&auto=format&fit=crop",
    ctaText: "SHOP READY TO WEAR"
  },
  {
    id: 3,
    subtitle: "UNSTITCHED LUXURY LAWN",
    title: "Colors of Celebration & Heritage",
    description: "Breathtaking digital prints and organza embroidered patches designed for unforgettable occasions.",
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1600&auto=format&fit=crop",
    ctaText: "VIEW NEW ARRIVALS"
  }
];

const FashionHeroSection = () => {
  const [slides, setSlides] = useState(DEFAULT_SLIDES);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const loadBanners = async () => {
      try {
        const data = await fetchBanners();
        if (data?.slides && data.slides.length > 0) {
          setSlides(data.slides);
        }
      } catch (error) {
        console.error("Failed to load header banners:", error);
      }
    };
    loadBanners();
  }, []);

  useEffect(() => {
    if (slides.length === 0) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative w-full h-[75vh] min-h-[550px] max-h-[750px] overflow-hidden bg-neutral-950 text-white font-sans-clean">
      {/* Background Image Carousel */}
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            index === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
          }`}
        >
          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent z-10" />
          <img
            src={slide.image}
            alt={slide.title}
            className="w-full h-full object-cover object-center scale-105 transition-transform duration-10000"
          />

          {/* Slide Text Content */}
          <div className="absolute inset-0 z-20 flex items-center">
            <div className="max-w-7xl mx-auto px-6 md:px-12 w-full">
              <div className="max-w-2xl space-y-5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold tracking-[0.25em] uppercase text-amber-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  {slide.subtitle}
                </div>
                <h1 className="font-luxury text-4xl sm:text-5xl md:text-6xl font-normal leading-[1.1] tracking-wide text-white">
                  {slide.title}
                </h1>
                <p className="text-gray-300 text-sm sm:text-base leading-relaxed font-light max-w-lg">
                  {slide.description}
                </p>

                <div className="pt-4 flex flex-wrap gap-4 items-center">
                  <button
                    onClick={() => scrollToSection("featured-collection")}
                    className="inline-block px-8 py-3.5 bg-white text-black text-xs font-bold tracking-[0.25em] uppercase rounded-full hover:bg-amber-100 hover:scale-[1.03] transition-all duration-300 shadow-xl cursor-pointer"
                  >
                    {slide.ctaText}
                  </button>
                  <button
                    onClick={() => scrollToSection("categories")}
                    className="inline-block px-8 py-3.5 bg-transparent border border-white/40 text-white text-xs font-semibold tracking-[0.2em] uppercase rounded-full hover:bg-white/10 transition duration-300 cursor-pointer"
                  >
                    BROWSE CATEGORIES
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Slide Navigation Controls */}
      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-black/30 backdrop-blur-md text-white border border-white/20 hover:bg-black/70 transition cursor-pointer"
        aria-label="Previous Slide"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-black/30 backdrop-blur-md text-white border border-white/20 hover:bg-black/70 transition cursor-pointer"
        aria-label="Next Slide"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Slide Indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentSlide(idx)}
            className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
              idx === currentSlide ? "w-8 bg-amber-200" : "w-2 bg-white/40"
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </section>
  );
};

export default FashionHeroSection;
