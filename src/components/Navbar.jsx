import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <header className="pagina-header">
            <div className="header-logo-container">
                <img
                    src="/img/logo-removebg-preview.png"
                    alt="Lo de Clau Logo"
                    className="header-logo"
                />
            </div>

            <nav className={`header-menu ${isOpen ? 'active' : ''}`}>
                <ul>
                    <li><a href="#" onClick={() => setIsOpen(false)}>Inicio</a></li>
                    <li><a href="#menu" onClick={() => setIsOpen(false)}>Menú</a></li>
                    <li><a href="#diario" onClick={() => setIsOpen(false)}>Menú del Día</a></li>
                    <li><a href="#contacto" onClick={() => setIsOpen(false)}>Contacto</a></li>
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
