import React from 'react';
import { User, LogOut, LayoutDashboard, ShoppingCart } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
    const { user, signOut, isAdmin } = useAuth();
    const { cart, setIsCartOpen } = useCart();
    const location = useLocation();
    const navigate = useNavigate();

    const isHome = location.pathname === '/';
    const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

    const handleScrollTo = (id) => {
        if (!isHome) {
            navigate('/');
            setTimeout(() => {
                document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
            }, 150);
        } else {
            document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const handleLogout = async () => {
        await signOut();
        navigate('/');
    };

    return (
        <header className="hidden md:block w-full bg-[#121212]/85 backdrop-blur-xl border-b border-white/10 shadow-lg">
            {/* Top Announcement Bar (inspirado en diseño1) */}
            <div className="w-full bg-gradient-to-r from-[#b83b1b] via-[#e44d26] to-[#b83b1b] text-white text-xs font-semibold tracking-wider text-center py-2 px-4 uppercase">
                ✨ Pedí directo por WhatsApp • Pizzas artesanales y comidas caseras hechas en el momento ✨
            </div>

            <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                {/* Brand / Logo */}
                <Link to="/" className="flex items-center gap-3 group">
                    <img
                        src="/img/logoBlanco-removebg-preview.png"
                        alt="Lo de Clau"
                        className="w-12 h-12 object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="flex flex-col leading-tight">
                        <span className="text-xl font-bold text-white tracking-wide">Lo de Clau</span>
                        <span className="text-[11px] uppercase tracking-widest text-[#e44d26] font-semibold">
                            Comidas Caseras
                        </span>
                    </div>
                </Link>

                {/* Center Navigation */}
                <nav className="flex items-center gap-8">
                    <Link
                        to="/"
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        className={`text-sm font-semibold transition-colors ${
                            isHome ? 'text-white' : 'text-gray-300 hover:text-white'
                        }`}
                    >
                        Inicio
                    </Link>

                    <button
                        type="button"
                        onClick={() => handleScrollTo('diario')}
                        className="text-sm font-semibold text-gray-300 hover:text-white transition-colors bg-transparent border-0 cursor-pointer"
                    >
                        Plato del Día
                    </button>

                    <button
                        type="button"
                        onClick={() => handleScrollTo('menu')}
                        className="text-sm font-semibold text-gray-300 hover:text-white transition-colors bg-transparent border-0 cursor-pointer"
                    >
                        Menú
                    </button>

                    <button
                        type="button"
                        onClick={() => handleScrollTo('contacto')}
                        className="text-sm font-semibold text-gray-300 hover:text-white transition-colors bg-transparent border-0 cursor-pointer"
                    >
                        Contacto
                    </button>
                </nav>

                {/* Right Actions */}
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => setIsCartOpen(true)}
                        className="relative flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-white text-sm font-semibold transition-all cursor-pointer"
                    >
                        <ShoppingCart size={18} className="text-[#e44d26]" />
                        <span>Carrito</span>
                        {cartCount > 0 && (
                            <span className="ml-0.5 min-w-[20px] h-5 px-1.5 rounded-full bg-[#e44d26] text-white text-xs font-bold flex items-center justify-center">
                                {cartCount}
                            </span>
                        )}
                    </button>

                    {isAdmin && (
                        <Link
                            to="/admin"
                            className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#e44d26] hover:bg-[#cf3f1a] text-white text-sm font-semibold shadow-md shadow-[#e44d26]/20 transition-all"
                        >
                            <LayoutDashboard size={17} />
                            <span>Panel Admin</span>
                        </Link>
                    )}

                    {user ? (
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-gray-300 hover:text-white hover:bg-white/10 text-sm font-medium transition-all bg-transparent border border-white/10 cursor-pointer"
                            title="Cerrar sesión"
                        >
                            <LogOut size={16} />
                            <span>Salir</span>
                        </button>
                    ) : (
                        <Link
                            to="/login"
                            className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#e44d26] hover:bg-[#cf3f1a] text-white text-sm font-semibold transition-all"
                        >
                            <User size={17} />
                            <span>Ingresar</span>
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Navbar;
