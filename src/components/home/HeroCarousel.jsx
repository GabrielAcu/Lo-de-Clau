import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react';

const HeroCarousel = () => {
    const slides = [
        {
            id: 1,
            image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=1400',
            mobileImage: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=700',
            badge: 'Especialidad de la casa',
            title: 'Pizzas Artesanales',
            subtitle: 'Masa casera, salsa natural y la mejor muzzarella recién salida del horno.',
            cta: 'Ver Menú'
        },
        {
            id: 2,
            image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?q=80&w=1400',
            mobileImage: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?q=80&w=700',
            badge: 'Receta tradicional',
            title: 'Sabores que Enamoran',
            subtitle: 'Ingredientes frescos seleccionados todos los días para tu mesa.',
            cta: 'Pedir Ahora'
        },
        {
            id: 3,
            image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=1400',
            mobileImage: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=700',
            badge: 'Hecho en el momento',
            title: 'Calentito a tu Puerta',
            subtitle: 'Armá tu pedido en segundos y confirmalo directo por WhatsApp.',
            cta: 'Explorar Menú'
        }
    ];

    const [current, setCurrent] = useState(0);
    const [showPromoPill, setShowPromoPill] = useState(true);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrent((prev) => (prev + 1) % slides.length);
        }, 6000);
        return () => clearInterval(timer);
    }, [slides.length]);

    const goPrev = () => setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
    const goNext = () => setCurrent((prev) => (prev + 1) % slides.length);

    const scrollToMenu = () => {
        document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <section
            aria-label="Destacados de Lo de Clau"
            className="relative w-full overflow-hidden rounded-2xl md:rounded-3xl shadow-2xl border border-white/10 my-4 md:my-8 group"
        >
            <div className="relative h-[420px] md:h-[500px] w-full">
                {/* Floating Promo Pill (inspirado en diseño1) */}
                {showPromoPill && (
                    <div className="absolute top-4 left-4 md:top-6 md:left-8 z-20 flex items-center gap-2.5 bg-[#f7f4ef]/95 text-[#1a1a1a] px-4 py-2 rounded-full shadow-lg text-xs md:text-sm font-medium backdrop-blur-md">
                        <Sparkles size={15} className="text-[#e44d26] flex-shrink-0" />
                        <span>Pedidos frescos hechos en el momento</span>
                        <button
                            type="button"
                            onClick={() => setShowPromoPill(false)}
                            aria-label="Cerrar aviso"
                            className="ml-1 text-gray-500 hover:text-black transition-colors bg-transparent border-0 cursor-pointer p-0.5"
                        >
                            <X size={14} />
                        </button>
                    </div>
                )}

                <AnimatePresence mode="wait">
                    <motion.div
                        key={current}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.55 }}
                        className="absolute inset-0"
                    >
                        <img
                            src={slides[current].mobileImage}
                            alt={slides[current].title}
                            className="w-full h-full object-cover md:hidden block"
                        />
                        <img
                            src={slides[current].image}
                            alt={slides[current].title}
                            className="w-full h-full object-cover hidden md:block"
                        />

                        {/* High-contrast Editorial Gradient Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/15 md:bg-gradient-to-r md:from-black/85 md:via-black/50 md:to-transparent flex flex-col justify-end md:justify-center p-6 md:p-14">
                            <div className="max-w-xl">
                                <motion.span
                                    initial={{ y: 12, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.1 }}
                                    className="inline-block text-xs uppercase tracking-[0.2em] font-semibold text-[#f5a623] mb-3"
                                >
                                    {slides[current].badge}
                                </motion.span>

                                <motion.h1
                                    initial={{ y: 18, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.2 }}
                                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                                    className="text-white text-4xl md:text-6xl font-bold mb-3 md:mb-4 leading-tight drop-shadow-lg"
                                >
                                    {slides[current].title}
                                </motion.h1>

                                <motion.p
                                    initial={{ y: 18, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.3 }}
                                    className="text-gray-200 text-sm md:text-lg mb-6 md:mb-8 leading-relaxed max-w-md"
                                >
                                    {slides[current].subtitle}
                                </motion.p>

                                {/* High-contrast CTA buttons (inspirado en diseño1 + diseño2/3) */}
                                <motion.div
                                    initial={{ y: 18, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.4 }}
                                    className="flex flex-wrap items-center gap-3"
                                >
                                    <button
                                        type="button"
                                        onClick={scrollToMenu}
                                        className="bg-white text-[#121212] hover:bg-[#f5a623] hover:text-[#121212] px-7 py-3 rounded-full font-bold text-sm uppercase tracking-wider shadow-xl transition-all duration-300 active:scale-95 cursor-pointer border-0"
                                    >
                                        {slides[current].cta}
                                    </button>
                                    <a
                                        href="#contacto"
                                        className="px-6 py-3 rounded-full font-semibold text-sm text-white border border-white/30 bg-black/30 backdrop-blur-md hover:bg-white/15 transition-all"
                                    >
                                        Cómo llegar
                                    </a>
                                </motion.div>
                            </div>
                        </div>
                    </motion.div>
                </AnimatePresence>

                {/* Prev / Next Editorial Arrows */}
                <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Slide anterior"
                    className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 text-white items-center justify-center backdrop-blur-md border border-white/15 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                >
                    <ChevronLeft size={20} />
                </button>
                <button
                    type="button"
                    onClick={goNext}
                    aria-label="Slide siguiente"
                    className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 text-white items-center justify-center backdrop-blur-md border border-white/15 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                >
                    <ChevronRight size={20} />
                </button>

                {/* Slide Indicators */}
                <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2 z-20">
                    {slides.map((slide, idx) => (
                        <button
                            key={slide.id}
                            type="button"
                            onClick={() => setCurrent(idx)}
                            aria-label={`Ir a ${slide.title}`}
                            className={`h-2 rounded-full transition-all border-0 cursor-pointer ${
                                current === idx ? 'bg-white w-7' : 'bg-white/45 w-2 hover:bg-white/75'
                            }`}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default HeroCarousel;
