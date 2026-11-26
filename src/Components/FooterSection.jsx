import React from "react";
import { useSite } from "../context/SiteContext.jsx";

const FooterSection = () => {
  const { settings } = useSite();

  const scrollToCollection = () => {
    document.getElementById("featured-collection")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="bg-[#111111] text-gray-400 font-sans-clean pt-16 pb-12 border-t border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Newsletter & Brand Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-neutral-800">
          
          {/* Col 1: Brand Info */}
          <div className="space-y-4">
            <div className="inline-block bg-white p-2 rounded-xl">
              <img
                src={settings.logoUrl || "/img/logo.png"}
                alt={settings.brandName || "Khayal's Collection"}
                className="h-12 w-auto object-contain"
              />
            </div>
            <p className="text-xs text-gray-400 font-light leading-relaxed">
              {settings.footerAbout || "Embodying Pakistan's rich textile heritage with contemporary luxury silhouettes, fine threadwork, and uncompromised elegance."}
            </p>
          </div>

          {/* Col 2: Collections */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold tracking-[0.2em] uppercase text-white">COLLECTIONS</h4>
            <ul className="space-y-2 text-xs font-light">
              <li><button onClick={() => { window.dispatchEvent(new CustomEvent('khayal:filter-category', { detail: 'Shawls' })); scrollToCollection(); }} className="hover:text-amber-200 transition cursor-pointer text-left">Shawls</button></li>
              <li><button onClick={() => { window.dispatchEvent(new CustomEvent('khayal:filter-category', { detail: 'Silk Collection' })); scrollToCollection(); }} className="hover:text-amber-200 transition cursor-pointer text-left">Silk Collection</button></li>
              <li><button onClick={() => { window.dispatchEvent(new CustomEvent('khayal:filter-category', { detail: 'Winter Collection' })); scrollToCollection(); }} className="hover:text-amber-200 transition cursor-pointer text-left">Winter Collection</button></li>
              <li><button onClick={() => { window.dispatchEvent(new CustomEvent('khayal:filter-category', { detail: 'Summer Collection' })); scrollToCollection(); }} className="hover:text-amber-200 transition cursor-pointer text-left">Summer Collection</button></li>
            </ul>
          </div>

          {/* Col 3: Customer Support */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold tracking-[0.2em] uppercase text-white">HELP & INFO</h4>
            <ul className="space-y-2 text-xs font-light">
              <li><span className="hover:text-white transition cursor-pointer">Track Your Order</span></li>
              <li><span className="hover:text-white transition cursor-pointer">Shipping & Delivery Timelines</span></li>
              <li><span className="hover:text-white transition cursor-pointer">Custom Size & Fitting Chart</span></li>
              <li><span className="hover:text-white transition cursor-pointer">Returns & Exchange Policy</span></li>
              <li><span className="hover:text-white transition cursor-pointer">Contact Us / WhatsApp Support</span></li>
            </ul>
          </div>

          {/* Col 4: Newsletter */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold tracking-[0.2em] uppercase text-white">JOIN OUR FASHION CLUB</h4>
            <p className="text-xs text-gray-400 font-light leading-relaxed">
              Subscribe to get exclusive early access to upcoming luxury drops and private VIP discounts.
            </p>
            <form onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-2">
              <input
                type="email"
                placeholder="Enter your email address"
                className="w-full px-4 py-2.5 bg-neutral-900 border border-neutral-800 rounded-full text-xs text-white placeholder-gray-500 focus:outline-none focus:border-white transition"
              />
              <button
                type="submit"
                className="w-full py-2.5 bg-white text-black text-xs font-bold tracking-[0.2em] uppercase rounded-full hover:bg-amber-100 transition cursor-pointer"
              >
                SUBSCRIBE
              </button>
            </form>
          </div>

        </div>

        {/* Bottom Bar: Copyright & Payment icons */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-light text-gray-500">
          <p>© 2026 KHAYAL'S COLLECTION LUXURY APPAREL. ALL RIGHTS RESERVED.</p>
          <div className="flex items-center gap-4 tracking-wider uppercase">
            <span>Visa</span>
            <span>MasterCard</span>
            <span>JazzCash</span>
            <span>EasyPaisa</span>
            <span>COD Available</span>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default FooterSection;
