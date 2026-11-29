import React from 'react';
import { MapPin, Navigation, Instagram, Star, ExternalLink } from 'lucide-react';

const GOOGLE_MAPS_URL =
    'https://www.google.com/maps/place/Lo+de+Clau/@-34.7405659,-58.3106736,17z/data=!3m1!4b1!4m6!3m5!1s0x95a32d42d7536e87:0xd62af54cb6c311a1!8m2!3d-34.7405703!4d-58.3080987!16s%2Fg%2F11whttllb5';

const GOOGLE_MAPS_EMBED =
    'https://maps.google.com/maps?q=-34.7405703,-58.3080987+(Lo+de+Clau)&hl=es&z=17&output=embed';

const INSTAGRAM_URL = 'https://www.instagram.com/lodeclau1/';

const Footer = () => {
    return (
        <footer className="w-full px-4 md:px-6 pb-8 md:pb-10">
            <div className="bg-[#19191b] border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-center">
                    {/* Columna izquierda: Ubicación, Opiniones Google y Redes */}
                    <div className="md:col-span-6 space-y-4">
                        <div className="flex items-center gap-3">
                            <img
                                src="/img/logoBlanco-removebg-preview.png"
                                alt="Lo de Clau"
                                loading="lazy"
                                className="w-11 h-11 object-contain"
                            />
                            <div>
                                <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.18em] font-semibold text-[#f5a623]">
                                    <MapPin size={12} /> Cómo Llegar
                                </span>
                                <h2
                                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                                    className="text-2xl md:text-3xl font-bold text-white leading-tight m-0"
                                >
                                    Lo de Clau
                                </h2>
                            </div>
                        </div>

                        <p className="text-gray-400 text-sm leading-relaxed m-0 max-w-md">
                            Retirá tu pedido por el local o pedí delivery directo desde nuestra web.
                        </p>

                        {/* Tarjeta compacta de Opiniones en Google Maps */}
                        <a
                            href={GOOGLE_MAPS_URL}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-all group"
                        >
                            <div>
                                <div className="flex items-center gap-1 text-[#f5a623]">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} size={15} fill="#f5a623" strokeWidth={1.5} />
                                    ))}
                                    <span className="ml-1.5 text-xs font-bold text-white">Opiniones en Google</span>
                                </div>
                                <p className="text-xs text-gray-400 m-0 mt-1">
                                    Mirá lo que dicen nuestros clientes o dejanos tu reseña
                                </p>
                            </div>
                            <ExternalLink size={16} className="text-gray-400 group-hover:text-white flex-shrink-0" />
                        </a>

                        {/* Botones compactos */}
                        <div className="flex flex-wrap gap-2.5 pt-1">
                            <a
                                href={GOOGLE_MAPS_URL}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#e44d26] hover:bg-[#cf3f1a] text-white font-bold text-xs md:text-sm shadow-md transition-all active:scale-95"
                            >
                                <Navigation size={15} />
                                <span>Cómo llegar</span>
                            </a>
                            <a
                                href={INSTAGRAM_URL}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs md:text-sm transition-all active:scale-95"
                            >
                                <Instagram size={15} className="text-[#f5a623]" />
                                <span>@lodeclau1</span>
                            </a>
                        </div>
                    </div>

                    {/* Columna derecha: Mapa compacto y redondeado */}
                    <div className="md:col-span-6">
                        <div className="w-full h-52 md:h-60 rounded-2xl overflow-hidden border border-white/15 shadow-lg bg-black/30">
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

                {/* Pie legal integrado dentro de la misma tarjeta redondeada */}
                <div className="mt-6 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-400">
                    <span>Pizzas artesanales y comidas caseras</span>
                    <span>&copy; {new Date().getFullYear()} Lo de Clau. Todos los derechos reservados.</span>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
