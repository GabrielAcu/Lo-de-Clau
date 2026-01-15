import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Loader2, Image as ImageIcon, ArrowLeft, ShoppingCart, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';

const ProductGrid = () => {
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingProducts, setLoadingProducts] = useState(false);
    const { addToCart } = useCart();

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('categorias')
                .select('*')
                .eq('activa', true) // ✅ FILTRO: Solo categorías activas
                .order('orden', { ascending: true });

            if (error) throw error;
            setCategories(data || []);
        } catch (error) {
            console.error('Error fetching categories:', error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCategoryClick = async (category) => {
        setSelectedCategory(category);
        setLoadingProducts(true);
        try {
            const { data, error } = await supabase
                .from('productos')
                .select('*')
                .eq('categoria_id', category.id)
                .order('nombre');

            if (error) throw error;
            setProducts(data || []);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoadingProducts(false);
        }
    };

    const handleBack = () => {
        setSelectedCategory(null);
        setProducts([]);
    };

    if (loading) {
        return (
            <div className="loading-state">
                <Loader2 className="animate-spin" size={48} />
                <p>Cargando catálogo...</p>
            </div>
        );
    }

    if (selectedCategory) {
        return (
            <div className="products-view fade-in">
                <button onClick={handleBack} className="back-btn">
                    <ArrowLeft size={20} /> Volver a Categorías
                </button>

                <h2 className="category-title">{selectedCategory.nombre}</h2>

                {loadingProducts ? (
                    <div className="loading-state">
                        <Loader2 className="animate-spin" size={32} />
                    </div>
                ) : products.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {products.map(product => (
                            <div key={product.id} className="bg-white rounded-xl overflow-hidden shadow-lg transition-transform duration-300 hover:-translate-y-1 flex flex-col">
                                <div className="h-48 w-full bg-gray-100 flex items-center justify-center overflow-hidden relative">
                                    {product.imagen_url ? (
                                        <img src={product.imagen_url} alt={product.nombre} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="flex flex-col items-center justify-center text-gray-400">
                                            <ImageIcon size={48} />
                                        </div>
                                    )}
                                </div>
                                <div className="p-5 flex-1 flex flex-col">
                                    <h3 className="text-lg font-bold text-gray-800 mb-1">{product.nombre}</h3>
                                    <p className="text-sm text-gray-600 mb-4 h-10 line-clamp-2">{product.descripcion}</p>
                                    <div className="mt-auto flex justify-between items-center w-full">
                                        <span className="text-xl font-bold text-gray-900">${product.precio}</span>
                                        <button
                                            onClick={() => addToCart(product)}
                                            className="bg-[#e44d26] text-white border-none py-2 px-4 rounded-full flex items-center gap-2 font-bold cursor-pointer transition-colors duration-200 hover:bg-[#c0391b]"
                                        >
                                            <Plus size={18} /> Agregar
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                        <p>No hay productos en esta categoría.</p>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
            {categories.length > 0 ? (
                categories.map((cat) => (
                    <div
                        key={cat.id}
                        className="relative h-64 rounded-2xl overflow-hidden cursor-pointer group shadow-xl transition-transform duration-300 hover:-translate-y-2"
                        onClick={() => handleCategoryClick(cat)}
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
                                <button className="bg-[#e44d26] text-white py-2 px-6 rounded-full font-bold text-sm opacity-0 transform translate-y-4 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 hover:bg-[#c0391b]">
                                    Ver Productos
                                </button>
                            </div>
                        </div>
                    </div>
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
