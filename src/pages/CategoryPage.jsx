import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { ArrowLeft, Loader2, ShoppingCart } from 'lucide-react';
import ActionableProductCard from '../components/product/ActionableProductCard';
import { useCart } from '../context/CartContext';
import { motion } from 'framer-motion';

const CategoryPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();

    const [category, setCategory] = useState(null);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            fetchCategoryData();
        }
    }, [id]);

    const fetchCategoryData = async () => {
        setLoading(true);
        try {
            // 1. Fetch Category Details (for header)
            // Assuming we use the 'id' (slug or actual ID) to find the category. 
            // If 'id' is a string slug (e.g. 'pizzas'), we need to query by that column or map it.
            // For now, let's assume 'id' passed in URL matches the 'id' or 'nombre' or consistent slug in DB.
            // Based on previous code, categories have 'id' (int8) and 'nombre'. 
            // Ideally URL should use ID or we fetch by name if we construct URL comfortably.
            // Let's assume we pass the ID for simplicity first, or handle slugify.

            // Fetch category details
            const { data: catData, error: catError } = await supabase
                .from('categorias')
                .select('*')
                .eq('id', id)
                .single();

            if (catError) throw catError;
            setCategory(catData);

            // 2. Fetch Products
            const { data: prodData, error: prodError } = await supabase
                .from('productos')
                .select('*')
                .eq('categoria_id', id)
                .order('nombre');

            if (prodError) throw prodError;
            setProducts(prodData || []);

        } catch (error) {
            console.error('Error fetching data:', error);
            // navigate('/'); // Redirect to home on error? Or show error state.
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#121212] flex items-center justify-center">
                <Loader2 className="animate-spin text-primary" size={48} />
            </div>
        );
    }

    if (!category) {
        return (
            <div className="min-h-screen bg-[#121212] flex flex-col items-center justify-center text-white">
                <p>Categoría no encontrada.</p>
                <button onClick={() => navigate('/')} className="mt-4 text-primary font-bold">Volver al Inicio</button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#121212] pb-24 md:pb-0">
            {/* Header de Categoría */}
            <div className="relative h-48 md:h-64 overflow-hidden">
                <img
                    src={category.imagen_bg || '/img/placeholder.png'}
                    alt={category.nombre}
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-black/40 to-transparent"></div>

                {/* Navbar / Back Button Area */}
                <div className="absolute top-0 left-0 right-0 p-4 flex items-center gap-4 pt- safe-top">
                    <button
                        onClick={() => navigate('/')}
                        className="bg-black/50 backdrop-blur-md p-2 rounded-full text-white hover:bg-black/70 transition-colors"
                    >
                        <ArrowLeft size={24} />
                    </button>
                    {/* Title in Header for desktop/scroll? Maybe just keep it simple */}
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                    <motion.h1
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="text-4xl md:text-5xl font-bold text-white uppercase tracking-wider drop-shadow-lg"
                    >
                        {category.nombre}
                    </motion.h1>
                    {/* Optional: Description or count */}
                    <p className="text-gray-300 text-sm md:text-base mt-2">
                        {category.activa === false
                            ? '🔴 ¡Muy pronto disponible! Podés ir mirando lo que se viene.'
                            : `${products.length} productos disponibles`}
                    </p>
                </div>
            </div>

            {/* Lista de Productos */}
            <div className="max-w-7xl mx-auto px-4 py-8">
                {products.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                        {products.map(product => (
                            <ActionableProductCard
                                key={product.id}
                                product={product}
                                onAdd={addToCart}
                                forceComingSoon={category.activa === false}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-gray-400 bg-white/5 rounded-xl border border-white/5">
                        <p>No hay productos en esta categoría por el momento.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CategoryPage;
