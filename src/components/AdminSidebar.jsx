
import React from 'react';
import { LayoutDashboard, Package, Calendar, Settings, LogOut, ShoppingBag, DollarSign, FolderTree, ShoppingCart, Warehouse, Receipt, TrendingUp, BarChart3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const AdminSidebar = ({ activeView, setActiveView, isOpen, onClose, onBackToPOS }) => {
    const { signOut } = useAuth();

    const menuItems = [
        { id: 'dashboard', label: 'Resumen del Día', icon: LayoutDashboard },
        { id: 'orders', label: 'Pedidos', icon: ShoppingBag },
        { id: 'financial_dashboard', label: 'Finanzas', icon: DollarSign },
        { id: 'expenses', label: 'Gastos', icon: Receipt },
        { id: 'products', label: 'Productos', icon: Package },
        { id: 'inventory', label: 'Inventario', icon: Warehouse },
        { id: 'purchases', label: 'Compras', icon: ShoppingCart },
        { id: 'pricing', label: 'Precios', icon: TrendingUp },
        { id: 'categories', label: 'Categorías', icon: FolderTree },
        { id: 'reports', label: 'Reportes', icon: BarChart3 },
        { id: 'menu', label: 'Menú del Día', icon: Calendar },
    ];

    const handleItemClick = (id) => {
        setActiveView(id);
        if (onClose) onClose();
    };

    return (
        <>
            {/* Overlay for mobile */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
                    style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 90 }}
                    onClick={onClose}
                />
            )}

            <aside className={`admin-sidebar ${isOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <h3>Lo de Clau</h3>
                    <span className="badge-admin">Admin</span>
                    {/* Botón cerrar para móvil */}
                </div>

                <nav className="sidebar-nav">
                    <ul>
                        {onBackToPOS ? (
                            <li>
                                <button
                                    onClick={onBackToPOS}
                                    className="sidebar-link return-pos"
                                    style={{ color: '#4CAF50', borderBottom: '1px solid rgba(76, 175, 80, 0.2)', marginBottom: '10px' }}
                                    title="Volver al Punto de Venta"
                                >
                                    <ShoppingCart size={20} />
                                    <span>🛒 Venta Mostrador</span>
                                </button>
                            </li>
                        ) : (
                            <li>
                                <Link
                                    to="/pos"
                                    onClick={() => onClose && onClose()}
                                    className="sidebar-link return-pos"
                                    style={{ color: '#4CAF50', borderBottom: '1px solid rgba(76, 175, 80, 0.2)', marginBottom: '10px', textDecoration: 'none' }}
                                    title="Abrir Caja / Venta en Mostrador"
                                >
                                    <ShoppingCart size={20} />
                                    <span>🛒 Venta Mostrador</span>
                                </Link>
                            </li>
                        )}
                        {menuItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <li key={item.id}>
                                    <button
                                        onClick={() => handleItemClick(item.id)}
                                        className={`sidebar-link ${activeView === item.id ? 'active' : ''}`}
                                        title={item.label}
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
                    <Link to="/" className="back-link">Página Web</Link>
                    <button onClick={signOut} className="logout-btn">
                        <LogOut size={18} />
                        <span>Cerrar Sesión</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default AdminSidebar;
