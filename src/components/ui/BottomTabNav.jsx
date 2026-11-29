import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home as HomeIcon, UtensilsCrossed, ShoppingBag, User, LayoutDashboard } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

const BottomTabNav = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { cart, setIsCartOpen } = useCart();
    const { user, isAdmin } = useAuth();

    const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

    const handleGoToMenu = () => {
        if (location.pathname !== '/') {
            navigate('/');
            setTimeout(() => {
                document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
            }, 150);
        } else {
            document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const accountPath = isAdmin ? '/admin' : '/login';
    const accountLabel = isAdmin ? 'Panel' : (user ? 'Cuenta' : 'Ingresar');

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-[#1a1a1a] border-t border-white/10 shadow-up pb-safe-area md:hidden xs:absolute xs:rounded-b-3xl z-50">
            <div className="flex justify-around items-center h-16">
                <Link
                    to="/"
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${location.pathname === '/' ? 'text-primary' : 'text-gray-400 hover:text-gray-200'}`}
                >
                    <div className="relative">
                        <HomeIcon className="h-5 w-5" />
                        {location.pathname === '/' && (
                            <motion.div
                                layoutId="active-tab"
                                className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-primary rounded-full"
                            />
                        )}
                    </div>
                    <span className="text-[10px] font-medium">Inicio</span>
                </Link>

                <button
                    type="button"
                    onClick={handleGoToMenu}
                    className="flex flex-col items-center justify-center w-full h-full space-y-1 text-gray-400 hover:text-gray-200 bg-transparent border-0"
                >
                    <UtensilsCrossed className="h-5 w-5" />
                    <span className="text-[10px] font-medium">Menú</span>
                </button>

                <button
                    type="button"
                    onClick={() => setIsCartOpen(true)}
                    className="flex flex-col items-center justify-center w-full h-full space-y-1 text-gray-400 hover:text-gray-200 bg-transparent border-0"
                >
                    <div className="relative">
                        <ShoppingBag className="h-5 w-5" />
                        {cartCount > 0 && (
                            <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 bg-primary text-[10px] text-white font-bold flex items-center justify-center rounded-full">
                                {cartCount}
                            </span>
                        )}
                    </div>
                    <span className="text-[10px] font-medium">Carrito</span>
                </button>

                <Link
                    to={accountPath}
                    className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${location.pathname === accountPath ? 'text-primary' : 'text-gray-400 hover:text-gray-200'}`}
                >
                    {isAdmin ? <LayoutDashboard className="h-5 w-5" /> : <User className="h-5 w-5" />}
                    <span className="text-[10px] font-medium">{accountLabel}</span>
                </Link>
            </div>
        </div>
    );
};

export default BottomTabNav;
