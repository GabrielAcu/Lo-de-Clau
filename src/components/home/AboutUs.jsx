import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

const HIGHLIGHTS = [
    'Masa casera hecha todos los días',
    'Atención cálida y pedidos rápidos por WhatsApp',
    'Porciones generosas con el sabor de barrio'
];

const AboutUs = () => {
    return (
        <section aria-label="Sobre Lo de Clau" className="py-4 md:py-8 overflow-hidden">
            <div className="bg-[#19191b] rounded-3xl p-6 md:p-12 border border-white/10 relative overflow-hidden shadow-2xl">
                <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#e44d26]/15 rounded-full blur-[110px] pointer-events-none" />

                <div className="flex flex-col md:flex-row items-center gap-8 md:gap-14 relative z-10">
                    {/* Image Section */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.96 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="w-full md:w-5/12"
                    >
                        <div className="relative aspect-[4/3] md:aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl border border-white/10 group">
                            <img
                                src="/img/1.jpg"
                                alt="Cocina casera de Lo de Clau"
                                loading="lazy"
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                            <div className="absolute bottom-4 left-4">
                                <span className="text-white text-xs font-semibold tracking-wider uppercase bg-black/60 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15">
                                    Cocina Familiar
                                </span>
                            </div>
                        </div>
                    </motion.div>

                    {/* Content Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="w-full md:w-7/12"
                    >
                        <span className="text-xs uppercase tracking-[0.2em] font-semibold text-[#f5a623]">
                            Nuestra Historia
                        </span>
                        <h2
                            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                            className="text-3xl md:text-5xl font-bold text-white mt-2 mb-5 leading-tight"
                        >
                            Pasión por la <span className="text-[#e44d26]">Cocina Casera</span>
                        </h2>
                        <p className="text-gray-300 text-base md:text-lg leading-relaxed mb-6">
                            En <strong className="text-white">Lo de Clau</strong> convertimos ingredientes frescos en momentos para compartir. Cada pizza y cada plato salen con el mismo cariño de siempre.
                        </p>

                        <ul className="space-y-3 mb-8">
                            {HIGHLIGHTS.map((item) => (
                                <li key={item} className="flex items-center gap-3 text-gray-200 text-sm md:text-base">
                                    <span className="w-6 h-6 rounded-full bg-[#e44d26]/20 text-[#f5a623] flex items-center justify-center flex-shrink-0">
                                        <Check size={14} strokeWidth={3} />
                                    </span>
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>

                        <div className="flex flex-wrap gap-4">
                            <div className="px-5 py-3 bg-white/[0.04] rounded-2xl border border-white/10">
                                <span className="block text-2xl font-bold text-white">+10</span>
                                <span className="text-xs text-gray-400 uppercase tracking-wider">Años de sabor</span>
                            </div>
                            <div className="px-5 py-3 bg-white/[0.04] rounded-2xl border border-white/10">
                                <span className="block text-2xl font-bold text-white">100%</span>
                                <span className="text-xs text-gray-400 uppercase tracking-wider">Artesanal</span>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default AboutUs;
