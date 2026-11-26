import React from 'react';
import Navbar from '../Components/Navbar.jsx';
import FashionHeroSection from '../Components/FashionHeroSection.jsx';
import LogoMarqueeRoller from '../Components/LogoMarqueeRoller.jsx';
import FashionCategoryGrid from '../Components/FashionCategoryGrid.jsx';
import FashionProductsSection from '../Components/FashionProductsSection.jsx';
import FashionBrandFeatures from '../Components/FashionBrandFeatures.jsx';
import FooterSection from '../Components/FooterSection.jsx';

const Home = () => {
  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans-clean">
      <Navbar />
      <main>
        <FashionHeroSection />
        <LogoMarqueeRoller />
        <FashionCategoryGrid />
        <FashionProductsSection />
        <FashionBrandFeatures />
      </main>
      <FooterSection />
    </div>
  );
};

export default Home;
