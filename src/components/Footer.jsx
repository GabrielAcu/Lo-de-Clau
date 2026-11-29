import React from 'react';
import { MessageCircle } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="w-full py-12 px-6 bg-[#161618] border-t border-white/10">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-3">
                    <img
                        src="/img/logoBlanco-removebg-preview.png"
                        alt="Lo de Clau"
                        loading="lazy"
                        className="w-11 h-11 object-contain"
                    />
                    <div className="text-left">
                        <h3 className="text-white font-bold text-base">Lo de Clau</h3>
                        <p className="text-gray-400 text-xs">Pizzas artesanales y comidas caseras</p>
                    </div>
                </div>

                <a
                    href="https://wa.me/5491160426111?text=Hola!%20Quisiera%20hacer%20una%20consulta%20sobre%20el%20men%C3%BA"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-[#111] font-bold text-sm shadow-lg transition-all active:scale-95"
                >
                    <MessageCircle size={18} />
                    <span>Escribinos por WhatsApp</span>
                </a>

                <p className="text-gray-400 text-xs text-center md:text-right">
                    &copy; {new Date().getFullYear()} Lo de Clau. Todos los derechos reservados.
                </p>
            </div>
        </footer>
    );
};

export default Footer;
