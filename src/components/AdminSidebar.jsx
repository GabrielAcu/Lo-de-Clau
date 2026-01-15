
import React from 'react';
import { LayoutDashboard, Package, Calendar, Settings, LogOut, ShoppingBag, DollarSign, FolderTree, ChefHat, ShoppingCart, Warehouse, Receipt } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const AdminSidebar = ({ activeView, setActiveView }) => {
    const { signOut } = useAuth();

    const menuItems = [
        { id: 'dashboard', label: 'Panel Principal', icon: LayoutDashboard },
        { id: 'orders', label: 'Pedidos', icon: ShoppingBag },
        { id: 'sales', label: 'Ventas', icon: Receipt },
        { id: 'products', label: 'Productos', icon: Package },
        { id: 'recipes', label: 'Recetas', icon: ChefHat },
        { id: 'inventory', label: 'Inventario', icon: Warehouse },
        { id: 'purchases', label: 'Compras', icon: ShoppingCart },
        { id: 'pricing', label: 'Precios', icon: DollarSign },
        { id: 'categories', label: 'Categorías', icon: FolderTree },
        { id: 'menu', label: 'Menú del Día', icon: Calendar },
        // { id: 'settings', label: 'Configuración', icon: Settings },
    ];

    return (
        <aside className="admin-sidebar">
            <div className="sidebar-header">
                <h3>Lo de Clau</h3>
                <span className="badge-admin">Admin</span>
            </div>

            <nav className="sidebar-nav">
                <ul>
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <li key={item.id}>
                                <button
                                    onClick={() => setActiveView(item.id)}
                                    className={`sidebar-link ${activeView === item.id ? 'active' : ''}`}
                                >
                                    <Icon size={20} />
                                    <span>{item.label}</span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            <div className="sidebar-footer">
                <Link to="/" className="back-link">Volver a la Web</Link>
                <button onClick={signOut} className="logout-btn">
                    <LogOut size={18} />
                    <span>Cerrar Sesión</span>
                </button>
            </div>
        </aside>
    );
};

export default AdminSidebar;
