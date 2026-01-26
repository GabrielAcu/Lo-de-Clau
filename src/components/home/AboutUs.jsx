import React from 'react';
import { motion } from 'framer-motion';

const AboutUs = () => {
    return (
        <section className="py-16 bg-[#121212] overflow-hidden">
            <div className="max-w-5xl mx-auto px-6">
                <div className="bg-[#1a1a1a] rounded-[2rem] p-8 md:p-12 border border-white/5 relative overflow-hidden">
                    {/* Decorative Blob */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[100px] -z-0 pointer-events-none"></div>

                    <div className="flex flex-col md:flex-row items-center gap-10 md:gap-14 relative z-10">
                        {/* Image Section */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                            className="w-full md:w-5/12"
                        >
                            <div className="relative aspect-square md:aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl border border-white/10 group">
                                <img
                                    src="/img/1.jpg"
                                    alt="Nuestro Local"
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                                <div className="absolute bottom-4 left-4 right-4">
                                    <p className="text-white text-sm font-medium bg-black/50 backdrop-blur-md px-3 py-1 rounded-full inline-block">
                                        Desde 2025
                                    </p>
                                </div>
                            </div>
                        </motion.div>

                        {/* Content Section */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className="w-full md:w-7/12"
                        >
                            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
                                Pasión por la <br /> <span className="text-primary">Cocina Casera</span>
                            </h2>
                            <p className="text-gray-400 text-base md:text-lg leading-relaxed mb-6">
                                En <strong className="text-white">Lo de Clau</strong>, convertimos ingredientes frescos en momentos inolvidables. Nacimos como un pequeño sueño familiar y hoy somos el sabor que eligen nuestros vecinos.
                            </p>
                            <p className="text-gray-400 text-base leading-relaxed mb-8">
                                Cada receta tiene historia, cada plato tiene dedicación. No solo servimos comida, compartimos nuestra tradición en cada bocado.
                            </p>

                            <div className="flex gap-4">
                                <div className="px-5 py-3 bg-white/5 rounded-xl border border-white/5">
                                    <span className="block text-2xl font-bold text-white">+10</span>
                                    <span className="text-xs text-gray-400 uppercase tracking-wider">Años</span>
                                </div>
                                <div className="px-5 py-3 bg-white/5 rounded-xl border border-white/5">
                                    <span className="block text-2xl font-bold text-white">5k+</span>
                                    <span className="text-xs text-gray-400 uppercase tracking-wider">Clientes</span>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AboutUs;
