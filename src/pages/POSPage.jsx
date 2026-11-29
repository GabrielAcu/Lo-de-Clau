import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { PAID_ORDER_STATUSES } from '../utils/financialCalculations';
import { Settings, LogOut, User, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import AdminDashboard from './AdminDashboard';
import MobileBottomNav from '../components/MobileBottomNav';


import InventoryManager from '../components/admin/InventoryManager';
import PurchaseManager from '../components/admin/PurchaseManager';
import './POSPage.css';

const POSPage = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);
    // const [showAdminPanel, setShowAdminPanel] = useState(false); // Removed in favor of activeTab='admin'
    const [activeTab, setActiveTab] = useState('sales'); // sales, orders, inventory, admin
    const [todaySales, setTodaySales] = useState(0);
    const [customerInfo, setCustomerInfo] = useState({
        nombre: '',
        telefono: '',
        metodo_pago: 'efectivo'
    });

    const { user, signOut } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);

            // Cargar categorías activas y sus productos
            const { data: activeCats } = await supabase
                .from('categorias')
                .select('id, nombre, orden')
                .eq('activa', true)
                .order('orden', { ascending: true });

            const catsList = activeCats || [];
            setCategories(catsList);
            if (catsList.length > 0 && selectedCategory === 'all') {
                setSelectedCategory(String(catsList[0].id));
            }

            const activeIds = catsList.map(c => c.id);
            let productsData = [];
            if (activeIds.length > 0) {
                const { data } = await supabase
                    .from('productos')
                    .select('*')
                    .in('categoria_id', activeIds)
                    .order('nombre');
                productsData = data || [];
            }

            // Cargar ventas cobradas del día
            const today = new Date().toISOString().split('T')[0];
            const { data: salesData } = await supabase
                .from('ventas')
                .select('total, estado')
                .in('estado', PAID_ORDER_STATUSES)
                .gte('fecha', today);

            const total = (salesData || []).reduce((sum, sale) => sum + Number(sale.total || 0), 0);

            setProducts(productsData);
            setTodaySales(total);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };

    const addToCart = (product) => {
        const existing = cart.find(item => item.id === product.id);

        if (existing) {
            setCart(cart.map(item =>
                item.id === product.id
                    ? { ...item, cantidad: item.cantidad + 1 }
                    : item
            ));
        } else {
            setCart([...cart, { ...product, cantidad: 1 }]);
        }
    };

    const updateQuantity = (productId, newQuantity) => {
        if (newQuantity <= 0) {
            setCart(cart.filter(item => item.id !== productId));
        } else {
            setCart(cart.map(item =>
                item.id === productId
                    ? { ...item, cantidad: newQuantity }
                    : item
            ));
        }
    };

    const calculateTotal = () => {
        return cart.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    };

    const handleCompleteSale = async () => {
        if (cart.length === 0) {
            alert('El carrito está vacío');
            return;
        }

        try {
            const total = calculateTotal();

            // Crear venta
            const { data: venta, error: ventaError } = await supabase
                .from('ventas')
                .insert({
                    total: total,
                    cliente_nombre: customerInfo.nombre || null,
                    cliente_telefono: customerInfo.telefono || null,
                    metodo_pago: customerInfo.metodo_pago,
                    estado: 'completada',
                    detalles: { items: cart }
                })
                .select()
                .single();

            if (ventaError) throw ventaError;

            // Crear detalles de venta
            const detalles = cart.map(item => ({
                venta_id: venta.id,
                producto_id: item.id,
                cantidad: item.cantidad,
                precio_unitario: item.precio,
                subtotal: item.precio * item.cantidad
            }));

            const { error: detallesError } = await supabase
                .from('detalle_ventas')
                .insert(detalles);

            if (detallesError) throw detallesError;

            alert(`✅ Venta registrada!\n\nTotal: $${total.toFixed(2)}`);

            // Limpiar
            setCart([]);
            setCustomerInfo({ nombre: '', telefono: '', metodo_pago: 'efectivo' });
            loadData(); // Recargar ventas del día
        } catch (error) {
            console.error('Error completing sale:', error);
            alert('❌ Error al registrar la venta: ' + error.message);
        }
    };

    const handleLogout = async () => {
        await signOut();
        navigate('/login');
    };

    if (loading) {
        return (
            <div className="pos-loading">
                <div className="loading-spinner"></div>
                <p>Cargando punto de venta...</p>
            </div>
        );
    }

    return (
        <div className="pos-page">
            {/* Header - Hidden in admin mode for true full-screen experience */}
            {activeTab !== 'admin' && (
                <header className="pos-header desktop-only">
                    <div className="pos-brand">
                        <h1>🍕 Lo de Clau</h1>
                        <span className="pos-subtitle">Punto de Venta</span>
                    </div>

                    <div className="pos-stats">
                        <div className="stat-item">
                            <span className="stat-label">Ventas Hoy</span>
                            <span className="stat-value">${todaySales.toFixed(2)}</span>
                        </div>
                    </div>

                    <div className="pos-actions">
                        <div className="user-info">
                            <User size={20} />
                            <span>{user?.email}</span>
                        </div>
                        <button className="btn-admin" onClick={() => navigate('/admin')}>
                            <Settings size={20} />
                            <span>Panel Admin</span>
                        </button>
                        <button className="btn-logout" onClick={handleLogout}>
                            <LogOut size={20} />
                        </button>
                    </div>
                </header>
            )}

            {/* Main Content */}
            {activeTab === 'sales' && (
                <div className="pos-main">
                    {/* Products Grid */}
                    <div className="pos-products">
                        <div className="mobile-header mobile-only">
                            <h2 style={{ fontSize: '1.5rem', margin: 0 }}>🍕 Ventas</h2>
                        </div>

                        <h2 className="desktop-only">Venta en Mostrador</h2>

                        {/* Buscador y filtro por categoría */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
                            <div style={{ position: 'relative' }}>
                                <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                                <input
                                    type="text"
                                    placeholder="Buscar producto (ej: muzzarella, coca, empanada)..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '10px 12px 10px 36px',
                                        borderRadius: '10px',
                                        border: '1px solid rgba(255,255,255,0.15)',
                                        background: 'rgba(255,255,255,0.06)',
                                        color: '#fff',
                                        fontSize: '0.9rem'
                                    }}
                                />
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                <button
                                    type="button"
                                    onClick={() => setSelectedCategory('all')}
                                    style={{
                                        padding: '6px 12px',
                                        borderRadius: '999px',
                                        border: '1px solid rgba(255,255,255,0.15)',
                                        background: selectedCategory === 'all' ? '#e44d26' : 'rgba(255,255,255,0.06)',
                                        color: '#fff',
                                        fontSize: '0.8rem',
                                        fontWeight: 600,
                                        cursor: 'pointer'
                                    }}
                                >
                                    Todas
                                </button>
                                {categories.map((cat) => (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() => setSelectedCategory(String(cat.id))}
                                        style={{
                                            padding: '6px 12px',
                                            borderRadius: '999px',
                                            border: '1px solid rgba(255,255,255,0.15)',
                                            background: selectedCategory === String(cat.id) ? '#e44d26' : 'rgba(255,255,255,0.06)',
                                            color: '#fff',
                                            fontSize: '0.8rem',
                                            fontWeight: 600,
                                            cursor: 'pointer'
                                        }}
                                    >
                                        {cat.nombre}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="products-grid">
                            {products
                                .filter((p) => {
                                    const matchesCat = selectedCategory === 'all' || String(p.categoria_id) === selectedCategory;
                                    const matchesSearch = !searchTerm.trim() || p.nombre.toLowerCase().includes(searchTerm.trim().toLowerCase());
                                    return matchesCat && matchesSearch;
                                })
                                .map(product => (
                                <div
                                    key={product.id}
                                    className="product-card"
                                    onClick={() => addToCart(product)}
                                >
                                    <div className="product-image-container">
                                        {product.imagen_url ? (
                                            <img src={product.imagen_url} alt={product.nombre} />
                                        ) : (
                                            <div className="product-placeholder">🍕</div>
                                        )}
                                    </div>
                                    <div className="add-overlay">+</div>
                                    <div className="product-card-info">
                                        <h4 className="product-name">{product.nombre}</h4>
                                        <span className="product-price">${product.precio}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Cart */}
                    <div className="pos-cart">
                        <h2>Carrito</h2>

                        {cart.length > 0 ? (
                            <>
                                <div className="cart-items">
                                    {cart.map(item => (
                                        <div key={item.id} className="cart-item">
                                            <div className="item-main-info">
                                                <div className="item-name">{item.nombre}</div>
                                                <div className="item-unit-price">${item.precio} c/u</div>
                                            </div>

                                            <div className="item-controls">
                                                <div className="item-quantity">
                                                    <button onClick={() => updateQuantity(item.id, item.cantidad - 1)}>−</button>
                                                    <span>{item.cantidad}</span>
                                                    <button onClick={() => updateQuantity(item.id, item.cantidad + 1)}>+</button>
                                                </div>
                                                <div className="item-total">
                                                    ${(item.precio * item.cantidad).toFixed(2)}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="cart-summary">
                                    <div className="customer-section">
                                        <input
                                            type="text"
                                            placeholder="Nombre del cliente (opcional)"
                                            value={customerInfo.nombre}
                                            onChange={(e) => setCustomerInfo({ ...customerInfo, nombre: e.target.value })}
                                        />
                                        <input
                                            type="tel"
                                            placeholder="Teléfono (opcional)"
                                            value={customerInfo.telefono}
                                            onChange={(e) => setCustomerInfo({ ...customerInfo, telefono: e.target.value })}
                                        />
                                        <select
                                            value={customerInfo.metodo_pago}
                                            onChange={(e) => setCustomerInfo({ ...customerInfo, metodo_pago: e.target.value })}
                                        >
                                            <option value="efectivo">💵 Efectivo</option>
                                            <option value="tarjeta">💳 Tarjeta</option>
                                            <option value="transferencia">🏦 Transferencia</option>
                                        </select>
                                    </div>

                                    <div className="total-section">
                                        <div className="total-label">TOTAL</div>
                                        <div className="total-amount">${calculateTotal().toFixed(2)}</div>
                                    </div>

                                    <button className="btn-charge" onClick={handleCompleteSale}>
                                        ✓ COBRAR
                                    </button>

                                    <button className="btn-clear" onClick={() => setCart([])}>
                                        Limpiar Carrito
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="empty-cart">
                                <p>🛒</p>
                                <p>Carrito vacío</p>
                                <p className="hint">Selecciona productos para comenzar</p>
                            </div>
                        )}
                    </div>
                </div>
            )}


            {/* Admin View - Full screen on active */}
            {activeTab === 'admin' && (
                <div className="admin-full-screen-view">
                    <AdminDashboard
                        onBackToPOS={() => setActiveTab('sales')}
                    />
                </div>
            )}

            {/* Mobile Content Views (Orders/Inventory/Purchases) */}
            <div className="mobile-view-container">
                {activeTab === 'orders' && (
                    <div className="mobile-view-content fade-in">
                        <div className="mobile-header">
                            <h2>🛍️ Pedidos</h2>
                        </div>
                        {/* Reusing AdminDashboard's logic implicitly via a simplified view or calling AdminDashboard in a container */}
                        <AdminDashboard initialView="orders" mobileEmbedded={true} />
                    </div>
                )}

                {activeTab === 'purchases' && (
                    <div className="mobile-view-content fade-in">
                        <div className="mobile-header">
                            <h2>🛒 Compras</h2>
                        </div>
                        <PurchaseManager />
                    </div>
                )}

                {activeTab === 'inventory' && (
                    <div className="mobile-view-content fade-in">
                        <div className="mobile-header">
                            <h2>📦 Stock Rápido</h2>
                        </div>
                        <InventoryManager />
                    </div>
                )}
            </div>

            {/* Mobile Bottom Navigation */}
            <MobileBottomNav
                activeTab={activeTab}
                onTabChange={setActiveTab}
                onOpenMenu={() => setActiveTab('admin')}
            />
            {/* Admin Modal Removed */}
        </div >
    );
};

export default POSPage;
