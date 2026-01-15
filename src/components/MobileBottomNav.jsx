import React from 'react';
import { ShoppingBag, Pizza, Package, Settings, ShoppingCart } from 'lucide-react';
import './MobileBottomNav.css';

const MobileBottomNav = ({ activeTab, onTabChange, onOpenMenu }) => {
    return (
        <div className="mobile-bottom-nav">
            <button
                className={`nav-item ${activeTab === 'orders' ? 'active' : ''}`}
                onClick={() => onTabChange('orders')}
            >
                <ShoppingBag size={22} />
                <span>Pedidos</span>
            </button>

            <button
                className={`nav-item ${activeTab === 'purchases' ? 'active' : ''}`}
                onClick={() => onTabChange('purchases')}
            >
                <ShoppingCart size={22} />
                <span>Compras</span>
            </button>

            <div className="nav-center-wrapper">
                <button
                    className={`nav-item-center ${activeTab === 'sales' ? 'active' : ''}`}
                    onClick={() => onTabChange('sales')}
                >
                    <div className="center-icon">
                        <Pizza size={28} />
                    </div>
                    <span>Ventas</span>
                </button>
            </div>

            <button
                className={`nav-item ${activeTab === 'inventory' ? 'active' : ''}`}
                onClick={() => onTabChange('inventory')}
            >
                <Package size={22} />
                <span>Stock</span>
            </button>

            <button
                className={`nav-item ${activeTab === 'menu' ? 'active' : ''}`}
                onClick={onOpenMenu}
            >
                <Settings size={22} />
                <span>Admin</span>
            </button>
        </div>
    );
};

export default MobileBottomNav;
