import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Loader2, Image as ImageIcon } from 'lucide-react';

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
                <p>Cargando categorías...</p>
            </div>
        );
    }

    return (
        <div className="galeria">
            {categories.length > 0 ? (
                categories.map((cat) => (
                    <div key={cat.id} className="imagen-container">
                        {cat.imagen_bg ? (
                            <img src={cat.imagen_bg} alt={cat.nombre} className="galeria-imagen" loading="lazy" />
                        ) : (
                            <div className="galeria-imagen-placeholder">
                                <ImageIcon size={48} />
                                <span>{cat.nombre}</span>
                            </div>
                        )}
                        <div className="imagen-overlay">
                            {cat.icono && <img src={cat.icono} alt="" className="cat-icon" />}
                            <h3>{cat.nombre}</h3>
                            <a href="#" className="ver-menu">Ver Carta</a>
                        </div>
                    </div>
                ))
            ) : (
                <div className="empty-state">
                    <p>No hay categorías cargadas.</p>
                </div>
            )}

        </div>
    );
};

export default ProductGrid;
