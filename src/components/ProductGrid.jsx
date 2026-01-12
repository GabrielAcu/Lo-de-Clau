import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Loader2, Image as ImageIcon, ArrowLeft, ShoppingCart, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { motion } from 'framer-motion';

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
            <motion.div
                className="products-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
            >
                <button onClick={handleBack} className="back-btn">
                    <ArrowLeft size={20} /> Volver a Categorías
                </button>

                <h2 className="category-title">{selectedCategory.nombre}</h2>

                {loadingProducts ? (
                    <div className="loading-state">
                        <Loader2 className="animate-spin" size={32} />
                    </div>
                ) : products.length > 0 ? (
                    <div className="products-list-grid">
                        {products.map((product, index) => (
                            <motion.div
                                key={product.id}
                                className="product-card-public"
                                initial={{ opacity: 0, y: 50 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                            >
                                <div className="product-img-container">
                                    {product.imagen_url ? (
                                        <img src={product.imagen_url} alt={product.nombre} />
                                    ) : (
                                        <div className="placeholder-img"><ImageIcon /></div>
                                    )}
                                </div>
                                <div className="product-info-public">
                                    <h3>{product.nombre}</h3>
                                    <p className="desc">{product.descripcion}</p>
                                    <div className="price-row">
                                        <span className="price">${product.precio}</span>
                                        <button
                                            onClick={() => addToCart(product)}
                                            className="add-btn"
                                        >
                                            <Plus size={18} /> Agregar
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <p>No hay productos en esta categoría.</p>
                    </div>
                )}
            </motion.div>
        );
    }

    return (
        <div className="galeria">
            {categories.length > 0 ? (
                categories.map((cat, index) => (
                    <motion.div
                        key={cat.id}
                        className="imagen-container"
                        onClick={() => handleCategoryClick(cat)}
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                    >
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
                            <button className="ver-menu">Ver Productos</button>
                        </div>
                    </motion.div>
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
