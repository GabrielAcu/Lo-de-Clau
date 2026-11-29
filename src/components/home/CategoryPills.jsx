import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { Loader2 } from 'lucide-react';
import { getCategoryIconComponent } from '../../utils/categoryIcons';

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

    if (loading) {
        return (
            <div className="flex justify-center py-4">
                <Loader2 className="animate-spin text-white" size={20} />
            </div>
        );
    }

    return (
        <div className="w-full">
            {/* Mobile View: Flexible Grid/Wrap Pills */}
            <div className="md:hidden flex flex-wrap gap-3 pb-4 pt-2">
                {categories.map((cat) => {
                    const Icon = getCategoryIconComponent(cat.nombre);
                    return (
                        <Link
                            key={cat.id}
                            to={`/category/${cat.id}`}
                            className="flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/15 px-4 py-2.5 rounded-full whitespace-nowrap text-white hover:bg-[#e44d26]/20 hover:border-[#e44d26]/50 transition-all flex-grow justify-center"
                        >
                            <Icon size={18} className="text-[#f5a623] flex-shrink-0" />
                            <span className="font-semibold text-sm">{cat.nombre}</span>
                        </Link>
                    );
                })}
            </div>

            {/* Desktop View: Uniform Visual Category Pills */}
            <div className="hidden md:grid md:grid-cols-4 lg:grid-cols-8 gap-3 mb-8">
                {categories.map((cat) => {
                    const Icon = getCategoryIconComponent(cat.nombre);
                    return (
                        <Link
                            key={cat.id}
                            to={`/category/${cat.id}`}
                            className="flex flex-col items-center justify-center bg-white/[0.04] hover:bg-white/[0.09] p-5 rounded-2xl border border-white/10 hover:border-[#e44d26]/50 transition-all duration-300 group"
                        >
                            <span className="w-12 h-12 rounded-full bg-[#e44d26]/15 border border-[#e44d26]/35 flex items-center justify-center mb-3 text-[#f5a623] group-hover:bg-[#e44d26] group-hover:text-white group-hover:scale-110 transition-all duration-300">
                                <Icon size={24} strokeWidth={1.9} />
                            </span>
                            <span className="font-semibold text-sm text-gray-100 group-hover:text-white transition-colors">
                                {cat.nombre}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
};

export default CategoryPills;
