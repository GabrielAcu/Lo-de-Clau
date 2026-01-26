import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { Loader2 } from 'lucide-react';

const CategoryPills = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const { data, error } = await supabase
                    .from('categorias')
                    .select('*')
                    .eq('activa', true)
                    .order('orden', { ascending: true });

                if (error) throw error;
                setCategories(data || []);
            } catch (error) {
                console.error('Error fetching categories:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchCategories();
    }, []);

    if (loading) return <div className="flex justify-center py-4"><Loader2 className="animate-spin text-white" size={20} /></div>;

    return (
        <div className="w-full">
            {/* Mobile View: Flexible Grid/Wrap Pills */}
            <div className="md:hidden flex flex-wrap gap-3 pb-4 pt-2">
                {categories.map((cat) => (
                    <Link
                        key={cat.id}
                        to={`/category/${cat.id}`}
                        className="flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full whitespace-nowrap text-white hover:bg-white/20 transition-colors flex-grow justify-center"
                    >
                        {/* Use icon from DB if available, else placeholder or first letter */}
                        <span className="text-lg">
                            {cat.icono ? <img src={cat.icono} className="w-5 h-5 invert" alt="" /> : '🍽️'}
                        </span>
                        <span className="font-medium text-sm">{cat.nombre}</span>
                    </Link>
                ))}
            </div>

            {/* Desktop View: Grid of Cards (Visual Category Menu) - Hidden here as Home might separate it, 
                but keeping it consistent with previous code if it was used. 
                However, implementation plan says Desktop uses Sidebar/Grid. 
                The previous CategoryPills had a hidden desktop grid. 
                Let's keep it but ensure it links too. 
            */}
            <div className="hidden md:grid grid-cols-6 gap-4 mb-8">
                {categories.map((cat) => (
                    <Link
                        key={cat.id}
                        to={`/category/${cat.id}`}
                        className="flex flex-col items-center justify-center bg-card-dark/50 hover:bg-card-dark p-4 rounded-xl border border-white/5 transition-all group"
                    >
                        {/* Icon handling */}
                        <span className="text-3xl mb-2 group-hover:scale-110 transition-transform">
                            {cat.icono ? <img src={cat.icono} className="w-8 h-8 invert" alt="" /> : '🍽️'}
                        </span>
                        <span className="font-medium text-gray-200">{cat.nombre}</span>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default CategoryPills;
