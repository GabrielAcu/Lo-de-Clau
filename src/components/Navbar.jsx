import React, { useState } from 'react';
import { Menu, X, User, LogOut, LayoutDashboard, ShoppingCart } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';


const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const { user, signOut, isAdmin } = useAuth(); // Destructure isAdmin
    const { setIsCartOpen } = useCart();

    const openCart = () => setIsCartOpen(true);

    const location = useLocation();
    const isHome = location.pathname === '/';

    const AdminLink = () => {
        if (!isAdmin) return null;
        return (
            <li>
                <Link
                    to="/admin"
                    onClick={() => setIsOpen(false)}
                    style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#e44d26' }}
                >
                    <LayoutDashboard size={18} /> Admin
                </Link>
            </li>
        );
    };

    const handleLogout = async () => {
        await signOut();
        setIsOpen(false);
    };

    return (
        <header className="pagina-header hidden md:flex">
            <div className="header-logo-container">
                <Link to="/">
                    <img
                        src="/img/logo-removebg-preview.png"
                        alt="Lo de Clau Logo"
                        className="header-logo"
                    />
                </Link>
            </div>

            <nav className={`header-menu ${isOpen ? 'active' : ''}`}>
                <ul>
                    <li><Link to="/" onClick={() => setIsOpen(false)}>Inicio</Link></li>

                    {isHome && (
                        <>
                            <li><a href="#menu" onClick={() => setIsOpen(false)}>Menú</a></li>
                            <li><a href="#diario" onClick={() => setIsOpen(false)}>Menú del Día</a></li>
                            <li><a href="#contacto" onClick={() => setIsOpen(false)}>Contacto</a></li>
                        </>
                    )}

                    {/* Cart Trigger */}
                    <li>
                        <button
                            onClick={openCart}
                            className="flex items-center gap-2 text-dark font-bold hover:text-primary transition-colors"
                        >
                            <ShoppingCart size={20} />
                            <span>Carrito</span>
                        </button>
                    </li>

                    {user ? (
                        <>
                            {/* <li><Link to="/profile" onClick={() => setIsOpen(false)}>Mi Perfil</Link></li> */}
                            {user && (
                                <>
                                    {/* Using explicit role check from context would be cleaner if destructured, but we can rely on verifying user/profile */}
                                    {/* Link to Admin if profile says admin. We need to get profile or isAdmin from useAuth() destructuring above */}
                                    <AdminLink />
                                </>
                            )}
                            <li>
                                <button
                                    onClick={handleLogout}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: '#333',
                                        cursor: 'pointer',
                                        fontWeight: 'bold',
                                        fontFamily: 'inherit',
                                        fontSize: '1.2rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '5px'
                                    }}
                                >
                                    <LogOut size={18} /> Salir
                                </button>
                            </li>
                        </>
                    ) : (
                        <li>
                            <Link
                                to="/login"
                                onClick={() => setIsOpen(false)}
                                style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#e44d26' }}
                            >
                                <User size={18} /> Ingresar
                            </Link>
                        </li>
                    )}
                </ul>
            </nav>

            <div className="header-spacer">
                <button
                    className="menu-toggle"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    {isOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>
        </header>
    );
};

export default Navbar;
