import React from "react";
import { ArrowUpRight } from "lucide-react";

export const MAIN_CATEGORIES = [
  {
    id: "shawls",
    name: "Shawls",
    title: "Shawls",
    subtitle: "Pashmina, Kashmiri, Velvet & Hand-Embroidered Luxury Shawls",
    image: "https://images.unsplash.com/photo-1607522370275-f14206abe5d3?q=80&w=800&auto=format&fit=crop",
    tag: "SIGNATURE",
    categoryKey: "Shawls"
  },
  {
    id: "silk-collection",
    name: "Silk Collection",
    title: "Silk Collection",
    subtitle: "Pure Raw Silk, Banarsi Silk, Stitched & Festive Ensembles",
    image: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=800&auto=format&fit=crop",
    tag: "FESTIVE",
    categoryKey: "Silk Collection"
  },
  {
    id: "winter-collection",
    name: "Winter Collection",
    title: "Winter Collection",
    subtitle: "Warm Karandi, Khaddar, Marina & Luxurious Velvet Sets",
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop",
    tag: "WINTER '26",
    categoryKey: "Winter Collection"
  },
  {
    id: "summer-collection",
    name: "Summer Collection",
    title: "Summer Collection",
    subtitle: "Breathable Premium Lawn, Soft Cotton & Printed Chiffon",
    image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=800&auto=format&fit=crop",
    tag: "SUMMER '26",
    categoryKey: "Summer Collection"
  }
];

const FashionCategoryGrid = () => {
  const handleCategoryClick = (categoryKey) => {
    // Notify FashionProductsSection to switch to this category filter tab
    window.dispatchEvent(new CustomEvent("khayal:filter-category", { detail: categoryKey }));
    document.getElementById("featured-collection")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="categories" className="py-16 md:py-24 bg-white font-sans-clean">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <p className="text-xs font-bold tracking-[0.25em] text-gray-500 uppercase">
            FOUR SIGNATURE PORTIONS
          </p>
          <h2 className="font-luxury text-3xl sm:text-4xl md:text-5xl font-normal text-black tracking-wide">
            Explore By Category
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 font-light">
            Browse our four dedicated product lines curated for elegance in every season.
          </p>
          <div className="w-12 h-0.5 bg-black mx-auto mt-3" />
        </div>

        {/* Category Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {MAIN_CATEGORIES.map((cat) => (
            <div
              key={cat.id}
              onClick={() => handleCategoryClick(cat.categoryKey)}
              className="group relative h-[420px] rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col justify-end p-6 cursor-pointer"
            >
              {/* Background Image */}
              <img
                src={cat.image}
                alt={cat.title}
                className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-700 ease-out"
              />

              {/* Dark Overlay Gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent transition-opacity duration-300 group-hover:from-black/95" />

              {/* Top Tag Badge */}
              <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
                <span className="px-3 py-1 bg-white/90 backdrop-blur-md text-black text-[10px] font-extrabold tracking-[0.2em] uppercase rounded-full shadow">
                  {cat.tag}
                </span>
              </div>

              {/* Bottom Details */}
              <div className="relative z-10 space-y-2 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-luxury text-2xl font-normal tracking-wide text-white group-hover:text-amber-200 transition-colors">
                      {cat.title}
                    </h3>
                  </div>
                  <div className="h-9 w-9 rounded-full bg-white/20 backdrop-blur-md grid place-items-center text-white group-hover:bg-white group-hover:text-black transition-all">
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </div>
                <p className="text-gray-300 text-xs font-light line-clamp-2 leading-relaxed">
                  {cat.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FashionCategoryGrid;
