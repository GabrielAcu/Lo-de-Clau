import React from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { getFallbackProductImage } from '../../utils/categoryIcons';

const ActionableProductCard = ({ product, onAdd, forceComingSoon = false }) => {
    const imgSrc = getFallbackProductImage(product);
    const isComingSoon = forceComingSoon || product.disponible === false;

    return (
        <div className={`group relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden transition-all duration-300 flex flex-row md:flex-col h-32 md:h-auto ${isComingSoon ? 'opacity-85' : 'hover:bg-white/10'}`}>

            {/* Image Section */}
            <div className="w-28 md:w-full h-full md:h-48 relative flex-shrink-0 overflow-hidden">
                <img
                    src={imgSrc}
                    alt={product.nombre}
                    loading="lazy"
                    onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/2018/08/bg-cat-platos.png';
                    }}
                    className={`w-full h-full object-cover transition-transform duration-500 ${isComingSoon ? 'grayscale-[50%] brightness-75' : 'group-hover:scale-105'}`}
                />

                {/* Sello rojo "¡MUY PRONTO!" */}
                {isComingSoon && (
                    <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none p-2">
                        <div
                            style={{
                                transform: 'rotate(-14deg)',
                                border: '3px solid #dc2626',
                                color: '#dc2626',
                                background: 'rgba(255, 255, 255, 0.94)',
                                boxShadow: '0 6px 18px rgba(0,0,0,0.45)',
                                letterSpacing: '0.08em'
                            }}
                            className="px-2.5 py-1 md:px-4 md:py-1.5 rounded-md font-black text-[11px] md:text-base uppercase text-center leading-tight select-none"
                        >
                            ¡MUY PRONTO!
                        </div>
                    </div>
                )}

                {/* Desktop Overlay Action (solo si está disponible) */}
                {!isComingSoon && (
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity hidden md:flex items-center justify-center">
                        <button
                            onClick={() => onAdd(product)}
                            className="bg-primary text-white px-4 py-2 rounded-lg font-bold transform translate-y-4 group-hover:translate-y-0 transition-transform cursor-pointer border-0"
                        >
                            Agregar al Carrito
                        </button>
                    </div>
                )}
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
                        {product.descripcion || 'Delicioso plato preparado con ingredientes frescos.'}
                    </p>
                </div>

                <div className="flex justify-between items-end mt-1">
                    {isComingSoon ? (
                        <span className="text-red-400 font-bold text-xs md:text-sm uppercase tracking-wider">
                            Próximamente
                        </span>
                    ) : (
                        <>
                            <span className="text-primary font-bold text-lg md:text-xl">
                                ${Number(product.precio || 0).toLocaleString('es-AR')}
                            </span>

                            {/* Mobile Floating Add Button */}
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                onClick={() => onAdd(product)}
                                className="md:hidden w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white shadow-lg border-0 cursor-pointer"
                                aria-label={`Agregar ${product.nombre}`}
                            >
                                <Plus size={18} />
                            </motion.button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ActionableProductCard;
