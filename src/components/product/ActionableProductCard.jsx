import React from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { getFallbackProductImage } from '../../utils/categoryIcons';

const ActionableProductCard = ({ product, onAdd }) => {
    const imgSrc = getFallbackProductImage(product);

    return (
        <div className="group relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden hover:bg-white/10 transition-all duration-300 flex flex-row md:flex-col h-28 md:h-auto">

            {/* Image Section */}
            <div className="w-28 md:w-full h-full md:h-48 relative flex-shrink-0">
                <img
                    src={imgSrc}
                    alt={product.nombre}
                    loading="lazy"
                    onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/2018/08/bg-cat-platos.png';
                    }}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {/* Desktop Overlay Action (Quick Add) */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity hidden md:flex items-center justify-center">
                    <button
                        onClick={() => onAdd(product)}
                        className="bg-primary text-white px-4 py-2 rounded-lg font-bold transform translate-y-4 group-hover:translate-y-0 transition-transform"
                    >
                        Agregar al Carrito
                    </button>
                </div>
            </div>

            {/* Content Section */}
            <div className="flex-1 p-3 md:p-4 flex flex-col justify-between">
                <div>
                    <div className="flex justify-between items-start mb-1">
                        <h3 className="text-white font-bold text-sm md:text-lg leading-tight line-clamp-2">
                            {product.nombre}
                        </h3>
                    </div>
                    <p className="text-gray-400 text-xs md:text-sm line-clamp-2 md:line-clamp-3 mb-2">
                        {product.descripcion || "Delicioso plato preparado con ingredientes frescos."}
                    </p>
                </div>

                <div className="flex justify-between items-end mt-1">
                    <span className="text-primary font-bold text-lg md:text-xl">
                        ${product.precio?.toLocaleString()}
                    </span>

                    {/* Mobile Floating Add Button (Visible only on mobile/touch layouts inside the card) */}
                    <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => onAdd(product)}
                        className="md:hidden w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white shadow-lg"
                    >
                        <Plus size={18} />
                    </motion.button>
                </div>
            </div>
        </div>
    );
};

export default ActionableProductCard;
