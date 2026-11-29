import React from 'react';
import { Flame, ShieldCheck, Heart } from 'lucide-react';
import Footer from '../components/Footer';
import HeroCarousel from '../components/home/HeroCarousel';
import AboutUs from '../components/home/AboutUs';
import CategoryPills from '../components/home/CategoryPills';
import ProductGrid from '../components/ProductGrid';

const VALUE_BADGES = [
    {
        icon: Flame,
        title: 'Recién Horneado',
        desc: 'Preparado en el momento para que llegue calentito'
    },
    {
        icon: ShieldCheck,
        title: 'Calidad Fresca',
        desc: 'Ingredientes seleccionados todos los días'
    },
    {
        icon: Heart,
        title: 'Sabor Casero',
        desc: 'Receta familiar con la dedicación de siempre'
    }
];

const Home = () => {
    return (
        <div className="w-full pb-20 md:pb-0">
            <div className="px-4 md:px-6 space-y-12 md:space-y-16">
                {/* 1. Hero Editorial */}
                <HeroCarousel />

                {/* 2. Value Proposition Badges (inspirado en diseño2 y diseño3) */}
                <section aria-label="Por qué elegir Lo de Clau" className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                    {VALUE_BADGES.map(({ icon: Icon, title, desc }) => (
                        <div
                            key={title}
                            className="flex items-center gap-4 bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 rounded-2xl p-5 transition-all duration-300"
                        >
                            <div className="w-12 h-12 rounded-full bg-[#e44d26]/15 border border-[#e44d26]/40 flex items-center justify-center flex-shrink-0 text-[#f5a623]">
                                <Icon size={22} />
                            </div>
                            <div>
                                <h2 className="text-white font-bold text-sm md:text-base tracking-wide">
                                    {title}
                                </h2>
                                <p className="text-gray-400 text-xs md:text-sm leading-snug mt-0.5">
                                    {desc}
                                </p>
                            </div>
                        </div>
                    ))}
                </section>

                {/* 3. Menú Principal (lo más importante arriba, siguiendo jerarquía visual) */}
                <section id="menu" className="scroll-mt-32">
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 md:mb-8 gap-2">
                        <div>
                            <span className="text-xs uppercase tracking-[0.2em] font-semibold text-[#f5a623]">
                                Elegí tu favorito
                            </span>
                            <h2
                                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                                className="text-3xl md:text-4xl font-bold text-white mt-1"
                            >
                                Nuestro Menú
                            </h2>
                        </div>
                        <p className="text-gray-400 text-sm max-w-md">
                            Tocá una categoría para ver los productos disponibles y armar tu pedido al instante.
                        </p>
                    </div>

                    <div className="mb-8">
                        <CategoryPills />
                    </div>

                    <ProductGrid />
                </section>

                {/* 4. Sobre Nosotros */}
                <AboutUs />
            </div>

            {/* 5. Footer / Contacto */}
            <div id="contacto" className="mt-16">
                <Footer />
            </div>
        </div>
    );
};

export default Home;
