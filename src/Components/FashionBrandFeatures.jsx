import React from "react";
import { Truck, ShieldCheck, Scissors, RefreshCw } from "lucide-react";

const features = [
  {
    icon: Truck,
    title: "Worldwide Shipping",
    description: "Fast express dispatch across Pakistan, USA, UK & UAE."
  },
  {
    icon: ShieldCheck,
    title: "100% Pure Fabric",
    description: "Authentic premium lawn, chiffon, organza & silk guarantee."
  },
  {
    icon: Scissors,
    title: "Custom Stitching",
    description: "Tailored to perfection by master craftsmen to your size."
  },
  {
    icon: RefreshCw,
    title: "Hassle-Free Returns",
    description: "Easy 7-day exchange and dedicated customer care."
  }
];

const FashionBrandFeatures = () => {
  return (
    <section className="py-16 bg-white border-y border-gray-100 font-sans-clean">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          {features.map((item, idx) => {
            const IconComponent = item.icon;
            return (
              <div
                key={idx}
                className="flex flex-col items-center space-y-3 p-4 rounded-2xl hover:bg-gray-50/80 transition-colors duration-300"
              >
                <div className="h-12 w-12 rounded-full bg-neutral-100 text-black grid place-items-center mb-1">
                  <IconComponent className="h-6 w-6 stroke-[1.5]" />
                </div>
                <h3 className="text-sm font-bold tracking-wider uppercase text-black">
                  {item.title}
                </h3>
                <p className="text-gray-500 text-xs font-light max-w-xs leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FashionBrandFeatures;
