import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Loader2, Image as ImageIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getCategoryIconComponent } from '../utils/categoryIcons';

const ProductGrid = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        setLoading(true);
        try {
            // Traer todas las categorías: las inactivas se muestran con el sello "¡MUY PRONTO!"
            const { data, error } = await supabase
                .from('categorias')
                .select('*')
                .order('orden', { ascending: true });

            if (error) throw error;
            setCategories(data || []);
        } catch (error) {
            console.error('Error fetching categories:', error.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="loading-state">
                <Loader2 className="animate-spin" size={48} />
                <p>Cargando menú...</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
            {categories.length > 0 ? (
                categories.map((cat) => {
                    const Icon = getCategoryIconComponent(cat.nombre);
                    const isComingSoon = cat.activa === false;

                    return (
                        <Link
                            key={cat.id}
                            to={`/category/${cat.id}`}
                            className="relative h-64 rounded-2xl overflow-hidden cursor-pointer group shadow-xl border border-white/10 transition-transform duration-300 hover:-translate-y-1.5 block"
                        >
                            {cat.imagen_bg ? (
                                <img
                                    src={cat.imagen_bg}
                                    alt={cat.nombre}
                                    className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 ${isComingSoon ? 'grayscale-[45%] brightness-75' : ''}`}
                                    loading="lazy"
                                />
                            ) : (
                                <div className="w-full h-full bg-white/10 flex flex-col items-center justify-center text-gray-300">
                                    <ImageIcon size={64} className="mb-2" />
                                    <span className="text-xl font-bold">{cat.nombre}</span>
                                </div>
                            )}

                            {/* Sello rojo grande "¡MUY PRONTO!" cuando la categoría está pausada */}
                            {isComingSoon && (
                                <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
                                    <div
                                        style={{
                                            transform: 'rotate(-14deg)',
                                            border: '4px solid #dc2626',
                                            color: '#dc2626',
                                            background: 'rgba(255, 255, 255, 0.92)',
                                            boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
                                            letterSpacing: '0.12em'
                                        }}
                                        className="px-5 py-2 rounded-lg font-black text-xl md:text-2xl uppercase select-none"
                                    >
                                        ¡MUY PRONTO!
                                    </div>
                                </div>
                            )}

                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-6 z-10">
                                <div className="transform transition-transform duration-300 translate-y-2 group-hover:translate-y-0">
                                    <div className="w-11 h-11 rounded-full bg-black/55 backdrop-blur-md border border-white/20 flex items-center justify-center text-[#f5a623] mb-3 shadow-lg group-hover:bg-[#e44d26] group-hover:text-white transition-colors">
                                        <Icon size={22} strokeWidth={2} />
                                    </div>
                                    <h3 className="text-2xl font-bold text-white mb-2 drop-shadow-md">
                                        {cat.nombre}
                                    </h3>
                                    <div className={`${isComingSoon ? 'bg-red-700/90' : 'bg-[#e44d26] hover:bg-[#c0391b]'} text-white py-2 px-6 rounded-full font-bold text-sm w-max opacity-0 transform translate-y-4 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0`}>
                                        {isComingSoon ? 'Ver Adelanto' : 'Ver Productos'}
                                    </div>
                                </div>
                            </div>
                        </Link>
                    );
                })
            ) : (
                <div className="col-span-full flex flex-col items-center justify-center py-20 text-gray-400 bg-white/5 rounded-xl backdrop-blur-sm">
                    <p>No hay categorías cargadas.</p>
                </div>
            )}
        </div>
    );
};

export default ProductGrid;
