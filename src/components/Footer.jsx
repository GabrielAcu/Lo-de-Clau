import React from 'react';
import { MapPin, Navigation, Instagram } from 'lucide-react';

const GOOGLE_MAPS_URL =
    'https://www.google.com/maps/place/Lo+de+Clau/@-34.7405659,-58.3106736,17z/data=!3m1!4b1!4m6!3m5!1s0x95a32d42d7536e87:0xd62af54cb6c311a1!8m2!3d-34.7405703!4d-58.3080987!16s%2Fg%2F11whttllb5';

const GOOGLE_MAPS_EMBED =
    'https://maps.google.com/maps?q=-34.7405703,-58.3080987+(Lo+de+Clau)&hl=es&z=17&output=embed';

const INSTAGRAM_URL = 'https://www.instagram.com/lodeclau1/';

const Footer = () => {
    return (
        <footer className="w-full bg-[#161618] border-t border-white/10">
            {/* Sección Cómo Llegar con Google Maps interactivo */}
            <div className="max-w-7xl mx-auto px-4 md:px-6 pt-12 pb-10">
                <div className="bg-[#1c1c1f] border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                    <div className="md:col-span-5 space-y-4">
                        <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] font-semibold text-[#f5a623]">
                            <MapPin size={14} /> Ubicación
                        </span>
                        <h2
                            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                            className="text-3xl md:text-4xl font-bold text-white leading-tight m-0"
                        >
                            Cómo Llegar a <span className="text-[#e44d26]">Lo de Clau</span>
                        </h2>
                        <p className="text-gray-300 text-sm md:text-base leading-relaxed">
                            Podés retirar tu pedido directamente por nuestro local o pedir delivery desde el menú online.
                        </p>

                        <div className="pt-2 flex flex-wrap gap-3">
                            <a
                                href={GOOGLE_MAPS_URL}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#e44d26] hover:bg-[#cf3f1a] text-white font-bold text-sm shadow-lg shadow-[#e44d26]/25 transition-all active:scale-95"
                            >
                                <Navigation size={17} />
                                <span>Abrir en Google Maps</span>
                            </a>
                            <a
                                href={INSTAGRAM_URL}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-[#833ab4] via-[#fd1d1d] to-[#fcb045] hover:opacity-90 text-white font-bold text-sm shadow-lg transition-all active:scale-95"
                            >
                                <Instagram size={17} />
                                <span>@lodeclau1</span>
                            </a>
                        </div>
                    </div>

                    <div className="md:col-span-7">
                        <div className="w-full h-64 md:h-80 rounded-2xl overflow-hidden border border-white/15 shadow-xl bg-black/30">
                            <iframe
                                title="Ubicación de Lo de Clau en Google Maps"
                                src={GOOGLE_MAPS_EMBED}
                                className="w-full h-full border-0"
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                allowFullScreen
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Pie legal y marca */}
            <div className="border-t border-white/10 py-6 px-6">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <img
                            src="/img/logoBlanco-removebg-preview.png"
                            alt="Lo de Clau"
                            loading="lazy"
                            className="w-10 h-10 object-contain"
                        />
                        <div className="text-left">
                            <h3 className="text-white font-bold text-sm m-0">Lo de Clau</h3>
                            <p className="text-gray-400 text-xs m-0">Pizzas artesanales y comidas caseras</p>
                        </div>
                    </div>

                    <p className="text-gray-400 text-xs text-center md:text-right m-0">
                        &copy; {new Date().getFullYear()} Lo de Clau. Todos los derechos reservados.
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
