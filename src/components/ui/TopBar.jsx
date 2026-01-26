import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { ShoppingCart } from 'lucide-react';

const TopBar = () => {
    const { setIsCartOpen, cart } = useCart();
    const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
    return (
        <div className="fixed top-0 left-0 right-0 h-16 bg-black/80 backdrop-blur-md z-50 border-b border-white/10 flex items-center justify-between px-4 shadow-sm md:hidden xs:absolute xs:rounded-t-3xl">
            <div className="flex items-center gap-2">
                <img src="/img/logoBlanco-removebg-preview.png" alt="Logo" className="w-10 h-10 object-contain" />
                <h1 className="text-lg font-bold text-white">Lo de Clau</h1>
            </div>

            <div className="flex items-center gap-3">
                <button
                    onClick={() => setIsCartOpen(true)}
                    className="p-2 text-gray-300 hover:text-primary transition-colors relative"
                >
                    <ShoppingCart className="h-6 w-6" />
                    {cartCount > 0 && (
                        <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-[10px] text-white flex items-center justify-center rounded-full border border-black">
                            {cartCount}
                        </span>
                    )}
                </button>
            </div>
        </div>
    );
};

export default TopBar;
