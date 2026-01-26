import React from 'react';
import { Plus } from 'lucide-react';

const MiniProductCard = ({ product, onAdd }) => {
    return (
        <div className="bg-card rounded-xl overflow-hidden shadow-soft flex flex-col h-full min-w-[160px] snap-center">
            <div className="h-32 w-full bg-gray-100 relative">
                <img
                    src={product.image || "https://via.placeholder.com/150"}
                    alt={product.name}
                    className="w-full h-full object-cover"
                />
                {product.badge && (
                    <span className="absolute top-2 left-2 bg-primary text-white text-[10px] font-bold px-2 py-1 rounded-full">
                        {product.badge}
                    </span>
                )}
            </div>
            <div className="p-3 flex flex-col flex-1">
                <span className="text-xs text-gray-400 font-medium mb-1">{product.category}</span>
                <h4 className="text-sm font-bold text-gray-800 leading-tight mb-2 line-clamp-2">{product.name}</h4>

                <div className="mt-auto flex justify-between items-center">
                    <span className="text-base font-bold text-gray-900">${product.price}</span>
                    <button
                        onClick={() => onAdd && onAdd(product)}
                        className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-transform"
                    >
                        <Plus size={16} strokeWidth={3} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MiniProductCard;
