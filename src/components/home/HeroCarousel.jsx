import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const HeroCarousel = () => {
    const slides = [
        {
            id: 1,
            image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=1200",
            mobileImage: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600",
            title: "Pizzas Artesanales",
            subtitle: "Con la mejor muzzarella",
            cta: "Ver Menú"
        },
        {
            id: 2,
            image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=1200",
            mobileImage: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600",
            title: "Hamburguesas Caseras",
            subtitle: "Jugosas y gigantes",
            cta: "Pedir Ahora"
        },
        {
            id: 3,
            image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?q=80&w=1200",
            mobileImage: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?q=80&w=600",
            title: "Empanadas Salteñas",
            subtitle: "El verdadero sabor",
            cta: "Probar"
        }
    ];

    const [current, setCurrent] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrent((prev) => (prev + 1) % slides.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [slides.length]);

    return (
        <div className="relative w-full overflow-hidden rounded-xl md:rounded-2xl shadow-lg my-4 md:my-6 group">
            {/* Aspect Ratio Container: Mobile 4:5 or 1:1, Desktop 21:9 or 16:6 */}
            <div className="relative h-[400px] md:h-[400px] w-full">
                <AnimatePresence mode='wait'>
                    <motion.div
                        key={current}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5 }}
                        className="absolute inset-0"
                    >
                        {/* Mobile Image (shown on small screens) */}
                        <img
                            src={slides[current].mobileImage}
                            alt={slides[current].title}
                            className="w-full h-full object-cover md:hidden block"
                        />
                        {/* Desktop Image (shown on medium+ screens) */}
                        <img
                            src={slides[current].image}
                            alt={slides[current].title}
                            className="w-full h-full object-cover hidden md:block"
                        />

                        {/* Text Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6 md:p-12 md:justify-center md:items-start md:w-1/2 md:bg-gradient-to-r">
                            <motion.h2
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.2 }}
                                className="text-white text-3xl md:text-5xl font-bold mb-2 md:mb-4"
                            >
                                {slides[current].title}
                            </motion.h2>
                            <motion.p
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.3 }}
                                className="text-gray-200 text-lg md:text-xl mb-4 md:mb-6"
                            >
                                {slides[current].subtitle}
                            </motion.p>
                            <motion.button
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.4 }}
                                className="bg-primary text-white px-6 py-2 rounded-full font-semibold hover:bg-orange-600 transition-colors w-fit"
                            >
                                {slides[current].cta}
                            </motion.button>
                        </div>
                    </motion.div>
                </AnimatePresence>

                {/* Indicators */}
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 z-10">
                    {slides.map((_, idx) => (
                        <button
                            key={idx}
                            onClick={() => setCurrent(idx)}
                            className={`w-2 h-2 rounded-full transition-all ${current === idx ? 'bg-white w-6' : 'bg-white/50'
                                }`}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default HeroCarousel;
