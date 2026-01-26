import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Loader2, Image as ImageIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

const ProductGrid = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('categorias')
                .select('*')
                .eq('activa', true)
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
                categories.map((cat) => (
                    <Link
                        key={cat.id}
                        to={`/category/${cat.id}`}
                        className="relative h-64 rounded-2xl overflow-hidden cursor-pointer group shadow-xl transition-transform duration-300 hover:-translate-y-2 block"
                    >
                        {cat.imagen_bg ? (
                            <img src={cat.imagen_bg} alt={cat.nombre} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" loading="lazy" />
                        ) : (
                            <div className="w-full h-full bg-white/10 flex flex-col items-center justify-center text-gray-300">
                                <ImageIcon size={64} className="mb-2" />
                                <span className="text-xl font-bold">{cat.nombre}</span>
                            </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-6">
                            <div className="transform transition-transform duration-300 translate-y-2 group-hover:translate-y-0">
                                {cat.icono && <img src={cat.icono} alt="" className="w-12 h-12 mb-2 invert brightness-0 filter drop-shadow-lg" />}
                                <h3 className="text-2xl font-bold text-white mb-2 shadow-black drop-shadow-md">{cat.nombre}</h3>
                                <div className="bg-[#e44d26] text-white py-2 px-6 rounded-full font-bold text-sm w-max opacity-0 transform translate-y-4 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 hover:bg-[#c0391b]">
                                    Ver Productos
                                </div>
                            </div>
                        </div>
                    </Link>
                ))
            ) : (
                <div className="col-span-full flex flex-col items-center justify-center py-20 text-gray-400 bg-white/5 rounded-xl backdrop-blur-sm">
                    <p>No hay categorías cargadas.</p>
                </div>
            )}
        </div>
    );
};

export default ProductGrid;
