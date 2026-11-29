
import React from 'react';
import Footer from '../components/Footer';

import HeroCarousel from '../components/home/HeroCarousel';
import AboutUs from '../components/home/AboutUs';
import CategoryPills from '../components/home/CategoryPills';
import ProductGrid from '../components/ProductGrid';

const Home = () => {
    return (
        <div className="w-full pb-20 md:pb-0">
            {/* Contenedor principal con padding responsivo */}
            <div className="px-4 md:px-0">

                {/* Hero Section */}
                <HeroCarousel />

                {/* Categories Navigation */}
                <div className="mt-6">
                    <h3 className="text-white font-bold text-lg mb-4 md:hidden">Categorías</h3>
                    <CategoryPills />
                </div>

                {/* About Us Section */}
                <div className="mt-12 mb-8">
                    <AboutUs />
                </div>

                {/* Main Content Grid for Desktop (Sidebar + Content) goes here in future phases */}

                <div id="menu" className="mt-8">
                    <ProductGrid />
                </div>

            </div>

            {/* Footer */}
            <div id="contacto" className="mt-12">
                <Footer />
            </div>
        </div>
    );
};

export default Home;
