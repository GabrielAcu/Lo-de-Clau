import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { PAID_ORDER_STATUSES } from '../utils/financialCalculations';
import { Settings, LogOut, User, Search, Plus, Minus, ShoppingBag, X, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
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
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState('sales');
    const [todaySales, setTodaySales] = useState(0);
    const [showCheckoutModal, setShowCheckoutModal] = useState(false);
    const [customerInfo, setCustomerInfo] = useState({
        nombre: '',
        telefono: '',
        direccion: '',
        metodo_pago: 'efectivo'
    });

    const { user, signOut } = useAuth();
    const navigate = useNavigate();
    const toast = useToast();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);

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

    const getItemQty = (productId) => {
        const found = cart.find(item => item.id === productId);
        return found ? found.cantidad : 0;
    };

    const addToCart = (product) => {
        const existing = cart.find(item => item.id === product.id);
        if (existing) {
            setCart(cart.map(item =>
                item.id === product.id ? { ...item, cantidad: item.cantidad + 1 } : item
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
                item.id === productId ? { ...item, cantidad: newQuantity } : item
            ));
        }
    };

    const totalItems = cart.reduce((sum, item) => sum + item.cantidad, 0);
    const totalAmount = cart.reduce((sum, item) => sum + (Number(item.precio || 0) * item.cantidad), 0);

    // mode: 'cobrado' (estado: entregado) | 'pendiente' (paga al recibir)
    const handleCreateOrder = async (mode) => {
        if (cart.length === 0 || saving) return;

        setSaving(true);
        try {
            const estado = mode === 'cobrado' ? 'entregado' : 'pendiente';
            const notaBase = mode === 'cobrado' ? 'Cobrado en mostrador' : 'Orden de mostrador — Paga al recibir';
            const notas = customerInfo.direccion
                ? `${notaBase} | Dir: ${customerInfo.direccion}`
                : notaBase;

            const { data: venta, error: ventaError } = await supabase
                .from('ventas')
                .insert({
                    total: totalAmount,
                    cliente_nombre: customerInfo.nombre || (mode === 'cobrado' ? 'Cliente Mostrador' : 'Pedido Mostrador'),
                    cliente_telefono: customerInfo.telefono || null,
                    metodo_pago: customerInfo.metodo_pago,
                    estado,
                    detalles: {
                        items: cart.map(item => ({
                            id: item.id,
                            nombre: item.nombre,
                            precio: Number(item.precio),
                            cantidad: item.cantidad,
                            quantity: item.cantidad
                        })),
                        direccion_envio: customerInfo.direccion || 'Retiro / Mostrador'
                    },
                    notas
                })
                .select()
                .single();

            if (ventaError) throw ventaError;

            if (venta?.id) {
                const detalles = cart.map(item => ({
                    venta_id: venta.id,
                    producto_id: item.id,
                    cantidad: item.cantidad,
                    precio_unitario: Number(item.precio),
                    subtotal: Number(item.precio) * item.cantidad
                }));
                await supabase.from('detalle_ventas').insert(detalles);
            }

            if (mode === 'cobrado') {
                toast.success(`✅ Cobrado: $${totalAmount.toLocaleString('es-AR')} (sumado a Finanzas)`);
            } else {
                toast.success(`🛵 Orden #${venta?.id || ''} creada como Pendiente (ver en Pedidos)`);
            }

            setCart([]);
            setCustomerInfo({ nombre: '', telefono: '', direccion: '', metodo_pago: 'efectivo' });
            setShowCheckoutModal(false);
            loadData();
        } catch (error) {
            console.error('Error creating order:', error);
            toast.error('❌ Error al guardar la orden: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = async () => {
        await signOut();
        navigate('/login');
    };

    const filteredProducts = products.filter((p) => {
        const query = searchTerm.trim().toLowerCase();
        if (query) {
            // Si busca por texto, busca en TODAS las categorías para máxima rapidez
            return p.nombre.toLowerCase().includes(query);
        }
        return selectedCategory === 'all' || String(p.categoria_id) === selectedCategory;
    });

    if (loading) {
        return (
            <div className="pos-loading">
                <div className="loading-spinner"></div>
                <p>Cargando mostrador...</p>
            </div>
        );
    }

    const renderOrderCheckoutPanel = () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {cart.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 12px', color: '#9ca3af' }}>
                    <ShoppingBag size={36} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
                    <p style={{ margin: 0, fontWeight: 600 }}>Orden vacía</p>
                    <p style={{ margin: '4px 0 0', fontSize: '0.85rem' }}>Tocá <strong>+</strong> en los productos para armar el pedido.</p>
                </div>
            ) : (
                <>
                    {/* Lista compacta de ítems seleccionados */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
                        {cart.map(item => (
                            <div
                                key={item.id}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '8px',
                                    background: 'rgba(255,255,255,0.05)',
                                    padding: '8px 10px',
                                    borderRadius: '10px'
                                }}
                            >
                                <div style={{ minWidth: 0, flex: 1 }}>
                                    <div style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {item.nombre}
                                    </div>
                                    <div style={{ color: '#9ca3af', fontSize: '0.78rem' }}>
                                        ${Number(item.precio).toLocaleString('es-AR')} c/u
                                    </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <button type="button" onClick={() => updateQuantity(item.id, item.cantidad - 1)} style={qtyBtnStyle}>
                                        <Minus size={14} />
                                    </button>
                                    <span style={{ color: '#fff', fontWeight: 700, minWidth: '20px', textAlign: 'center' }}>{item.cantidad}</span>
                                    <button type="button" onClick={() => updateQuantity(item.id, item.cantidad + 1)} style={qtyBtnStyle}>
                                        <Plus size={14} />
                                    </button>
                                </div>
                                <div style={{ color: '#f5a623', fontWeight: 700, fontSize: '0.9rem', minWidth: '64px', textAlign: 'right' }}>
                                    ${(Number(item.precio) * item.cantidad).toLocaleString('es-AR')}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Datos opcionales del cliente */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        <input
                            type="text"
                            placeholder="Cliente (opcional)"
                            value={customerInfo.nombre}
                            onChange={(e) => setCustomerInfo({ ...customerInfo, nombre: e.target.value })}
                            style={inputStyle}
                        />
                        <select
                            value={customerInfo.metodo_pago}
                            onChange={(e) => setCustomerInfo({ ...customerInfo, metodo_pago: e.target.value })}
                            style={inputStyle}
                        >
                            <option value="efectivo">💵 Efectivo</option>
                            <option value="transferencia">🏦 Transferencia</option>
                            <option value="tarjeta">💳 Tarjeta</option>
                        </select>
                    </div>
                    <input
                        type="text"
                        placeholder="Dirección / nota si es envío (opcional)"
                        value={customerInfo.direccion}
                        onChange={(e) => setCustomerInfo({ ...customerInfo, direccion: e.target.value })}
                        style={inputStyle}
                    />

                    {/* Total */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px 14px',
                        borderRadius: '12px',
                        background: 'rgba(245, 166, 35, 0.1)',
                        border: '1px solid rgba(245, 166, 35, 0.3)'
                    }}>
                        <span style={{ color: '#d1d5db', fontWeight: 700, fontSize: '0.95rem' }}>TOTAL ({totalItems} ítems)</span>
                        <span style={{ color: '#f5a623', fontWeight: 800, fontSize: '1.35rem' }}>
                            ${totalAmount.toLocaleString('es-AR')}
                        </span>
                    </div>

                    {/* Dos botones claros: Cobrado ahora vs Paga al recibir */}
                    <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleCreateOrder('cobrado')}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            width: '100%',
                            padding: '14px',
                            borderRadius: '12px',
                            border: 'none',
                            background: '#16a34a',
                            color: '#fff',
                            fontWeight: 800,
                            fontSize: '0.95rem',
                            cursor: 'pointer'
                        }}
                    >
                        <CheckCircle2 size={20} />
                        {saving ? 'Guardando...' : 'YA PAGÓ (Cobrado ahora)'}
                    </button>

                    <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleCreateOrder('pendiente')}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            width: '100%',
                            padding: '13px',
                            borderRadius: '12px',
                            border: '1px solid rgba(245, 158, 11, 0.5)',
                            background: 'rgba(245, 158, 11, 0.16)',
                            color: '#fbbf24',
                            fontWeight: 800,
                            fontSize: '0.92rem',
                            cursor: 'pointer'
                        }}
                    >
                        <Clock size={19} />
                        PAGA AL RECIBIR (Dejar Pendiente)
                    </button>

                    <button
                        type="button"
                        onClick={() => { setCart([]); setShowCheckoutModal(false); }}
                        style={{
                            width: '100%',
                            padding: '8px',
                            background: 'transparent',
                            border: 'none',
                            color: '#9ca3af',
                            fontSize: '0.82rem',
                            cursor: 'pointer'
                        }}
                    >
                        Vaciar orden
                    </button>
                </>
            )}
        </div>
    );

    return (
        <div className="pos-page" style={{ minHeight: '100vh', background: '#121212', color: '#fff', paddingBottom: '130px' }}>
            {/* Desktop Header */}
            {activeTab !== 'admin' && (
                <header className="pos-header desktop-only">
                    <div className="pos-brand">
                        <h1>🍕 Lo de Clau</h1>
                        <span className="pos-subtitle">Mostrador / Comandas</span>
                    </div>

                    <div className="pos-stats">
                        <div className="stat-item">
                            <span className="stat-label">Cobrado Hoy</span>
                            <span className="stat-value">${todaySales.toLocaleString('es-AR')}</span>
                        </div>
                    </div>

                    <div className="pos-actions">
                        <div className="user-info">
                            <User size={18} />
                            <span>{user?.email}</span>
                        </div>
                        <button className="btn-admin" onClick={() => navigate('/admin')}>
                            <Settings size={18} />
                            <span>Panel Admin</span>
                        </button>
                        <button className="btn-logout" onClick={handleLogout} title="Cerrar sesión">
                            <LogOut size={18} />
                        </button>
                    </div>
                </header>
            )}

            {/* Main Counter View */}
            {activeTab === 'sales' && (
                <div style={{
                    maxWidth: '1280px',
                    margin: '0 auto',
                    padding: '12px 14px',
                    display: 'grid',
                    gridTemplateColumns: 'minmax(0, 1fr)',
                    gap: '20px'
                }} className="md:!grid-cols-[1fr_380px]">
                    {/* Columna izquierda: Buscador + Categorías + Lista compacta */}
                    <div>
                        {/* Cabecera móvil rápida */}
                        <div className="md:hidden" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                            <div>
                                <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>🍕 Mostrador</h2>
                                <span style={{ fontSize: '0.78rem', color: '#4ade80', fontWeight: 600 }}>
                                    Cobrado hoy: ${todaySales.toLocaleString('es-AR')}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => navigate('/admin')}
                                style={{
                                    padding: '7px 12px',
                                    borderRadius: '10px',
                                    background: 'rgba(255,255,255,0.08)',
                                    border: '1px solid rgba(255,255,255,0.14)',
                                    color: '#fff',
                                    fontSize: '0.8rem',
                                    fontWeight: 600
                                }}
                            >
                                Panel Admin
                            </button>
                        </div>

                        {/* Sticky Buscador + Categorías */}
                        <div style={{
                            position: 'sticky',
                            top: 0,
                            zIndex: 20,
                            background: '#121212',
                            paddingTop: '4px',
                            paddingBottom: '12px',
                            borderBottom: '1px solid rgba(255,255,255,0.08)',
                            marginBottom: '10px'
                        }}>
                            <div style={{ position: 'relative', marginBottom: '10px' }}>
                                <Search size={17} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                                <input
                                    type="text"
                                    placeholder="Buscar rápido (ej: muzza, coca, carne)..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '11px 36px 11px 38px',
                                        borderRadius: '12px',
                                        border: '1px solid rgba(255,255,255,0.16)',
                                        background: '#1c1c1e',
                                        color: '#fff',
                                        fontSize: '0.95rem'
                                    }}
                                />
                                {searchTerm && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchTerm('')}
                                        style={{
                                            position: 'absolute',
                                            right: '10px',
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            background: 'transparent',
                                            border: 'none',
                                            color: '#9ca3af',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <X size={16} />
                                    </button>
                                )}
                            </div>

                            {/* Categorías en una sola fila scrolleable */}
                            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '2px' }} className="scrollbar-hide">
                                {categories.map((cat) => {
                                    const active = !searchTerm && selectedCategory === String(cat.id);
                                    return (
                                        <button
                                            key={cat.id}
                                            type="button"
                                            onClick={() => { setSearchTerm(''); setSelectedCategory(String(cat.id)); }}
                                            style={{
                                                flexShrink: 0,
                                                padding: '7px 14px',
                                                borderRadius: '999px',
                                                border: active ? '1px solid #e44d26' : '1px solid rgba(255,255,255,0.14)',
                                                background: active ? '#e44d26' : '#1c1c1e',
                                                color: '#fff',
                                                fontSize: '0.84rem',
                                                fontWeight: 700,
                                                cursor: 'pointer'
                                            }}
                                        >
                                            {cat.nombre}
                                        </button>
                                    );
                                })}
                                <button
                                    type="button"
                                    onClick={() => { setSearchTerm(''); setSelectedCategory('all'); }}
                                    style={{
                                        flexShrink: 0,
                                        padding: '7px 14px',
                                        borderRadius: '999px',
                                        border: (!searchTerm && selectedCategory === 'all') ? '1px solid #e44d26' : '1px solid rgba(255,255,255,0.14)',
                                        background: (!searchTerm && selectedCategory === 'all') ? '#e44d26' : '#1c1c1e',
                                        color: '#fff',
                                        fontSize: '0.84rem',
                                        fontWeight: 700,
                                        cursor: 'pointer'
                                    }}
                                >
                                    Todas
                                </button>
                            </div>
                        </div>

                        {/* Lista compacta de productos (sin fotos gigantes) */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {filteredProducts.map((product) => {
                                const qty = getItemQty(product.id);
                                return (
                                    <div
                                        key={product.id}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            gap: '12px',
                                            padding: '11px 14px',
                                            borderRadius: '14px',
                                            background: qty > 0 ? 'rgba(228, 77, 38, 0.14)' : '#1a1a1c',
                                            border: qty > 0 ? '1px solid rgba(228, 77, 38, 0.65)' : '1px solid rgba(255,255,255,0.08)'
                                        }}
                                    >
                                        <div
                                            onClick={() => addToCart(product)}
                                            style={{ flex: 1, minWidth: 0, cursor: 'pointer' }}
                                        >
                                            <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.96rem', lineHeight: 1.25 }}>
                                                {product.nombre}
                                            </div>
                                            <div style={{ color: '#f5a623', fontWeight: 700, fontSize: '0.88rem', marginTop: '2px' }}>
                                                ${Number(product.precio || 0).toLocaleString('es-AR')}
                                            </div>
                                        </div>

                                        {qty === 0 ? (
                                            <button
                                                type="button"
                                                onClick={() => addToCart(product)}
                                                style={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '4px',
                                                    padding: '9px 14px',
                                                    borderRadius: '10px',
                                                    border: 'none',
                                                    background: '#e44d26',
                                                    color: '#fff',
                                                    fontWeight: 700,
                                                    fontSize: '0.85rem',
                                                    cursor: 'pointer',
                                                    flexShrink: 0
                                                }}
                                            >
                                                <Plus size={16} /> Agregar
                                            </button>
                                        ) : (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                                                <button
                                                    type="button"
                                                    onClick={() => updateQuantity(product.id, qty - 1)}
                                                    style={bigQtyBtnStyle}
                                                >
                                                    <Minus size={16} />
                                                </button>
                                                <span style={{ color: '#fff', fontWeight: 800, fontSize: '1.05rem', minWidth: '22px', textAlign: 'center' }}>
                                                    {qty}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => updateQuantity(product.id, qty + 1)}
                                                    style={{ ...bigQtyBtnStyle, background: '#e44d26', borderColor: '#e44d26' }}
                                                >
                                                    <Plus size={16} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}

                            {filteredProducts.length === 0 && (
                                <div style={{ textAlign: 'center', padding: '32px', color: '#9ca3af' }}>
                                    No se encontraron productos con "{searchTerm}".
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Columna derecha en Desktop: Orden actual siempre visible */}
                    <aside className="hidden md:block">
                        <div style={{
                            position: 'sticky',
                            top: '20px',
                            background: '#19191b',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '18px',
                            padding: '18px'
                        }}>
                            <h3 style={{ margin: '0 0 14px', fontSize: '1.15rem', fontWeight: 800 }}>🧾 Orden Actual</h3>
                            {renderOrderCheckoutPanel()}
                        </div>
                    </aside>
                </div>
            )}

            {/* Barra flotante fija en celular cuando hay ítems (nunca más scrollear hasta abajo) */}
            {activeTab === 'sales' && totalItems > 0 && !showCheckoutModal && (
                <div
                    className="md:hidden"
                    style={{
                        position: 'fixed',
                        left: '12px',
                        right: '12px',
                        bottom: '74px',
                        zIndex: 45
                    }}
                >
                    <button
                        type="button"
                        onClick={() => setShowCheckoutModal(true)}
                        style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '14px 18px',
                            borderRadius: '16px',
                            border: 'none',
                            background: 'linear-gradient(135deg, #e44d26, #c93b17)',
                            color: '#fff',
                            fontWeight: 800,
                            fontSize: '0.96rem',
                            boxShadow: '0 10px 30px rgba(228, 77, 38, 0.45)',
                            cursor: 'pointer'
                        }}
                    >
                        <span>🛒 {totalItems} {totalItems === 1 ? 'ítem' : 'ítems'} • ${totalAmount.toLocaleString('es-AR')}</span>
                        <span style={{ background: 'rgba(0,0,0,0.25)', padding: '5px 10px', borderRadius: '999px', fontSize: '0.84rem' }}>
                            Confirmar →
                        </span>
                    </button>
                </div>
            )}

            {/* Modal Bottom Sheet en celular para confirmar orden */}
            {showCheckoutModal && (
                <div
                    onClick={() => setShowCheckoutModal(false)}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0,0,0,0.72)',
                        zIndex: 80,
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'center'
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            width: '100%',
                            maxWidth: '500px',
                            background: '#19191b',
                            borderTopLeftRadius: '24px',
                            borderTopRightRadius: '24px',
                            borderTop: '1px solid rgba(255,255,255,0.12)',
                            padding: '20px 18px 28px',
                            maxHeight: '88vh',
                            overflowY: 'auto'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                            <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800 }}>🧾 Confirmar Orden</h3>
                            <button
                                type="button"
                                onClick={() => setShowCheckoutModal(false)}
                                style={{ background: 'rgba(255,255,255,0.08)', border: 'none', color: '#fff', borderRadius: '999px', padding: '6px', cursor: 'pointer' }}
                            >
                                <X size={18} />
                            </button>
                        </div>
                        {renderOrderCheckoutPanel()}
                    </div>
                </div>
            )}

            {/* Admin View */}
            {activeTab === 'admin' && (
                <div className="admin-full-screen-view">
                    <AdminDashboard onBackToPOS={() => setActiveTab('sales')} />
                </div>
            )}

            {/* Mobile Content Views */}
            <div className="mobile-view-container">
                {activeTab === 'orders' && (
                    <div className="mobile-view-content fade-in">
                        <AdminDashboard initialView="orders" mobileEmbedded={true} />
                    </div>
                )}
                {activeTab === 'purchases' && (
                    <div className="mobile-view-content fade-in">
                        <div className="mobile-header"><h2>🛒 Compras</h2></div>
                        <PurchaseManager />
                    </div>
                )}
                {activeTab === 'inventory' && (
                    <div className="mobile-view-content fade-in">
                        <div className="mobile-header"><h2>📦 Stock Rápido</h2></div>
                        <InventoryManager />
                    </div>
                )}
            </div>

            <MobileBottomNav
                activeTab={activeTab}
                onTabChange={setActiveTab}
                onOpenMenu={() => setActiveTab('admin')}
            />
        </div>
    );
};

const inputStyle = {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '10px',
    border: '1px solid rgba(255,255,255,0.14)',
    background: '#242428',
    color: '#fff',
    fontSize: '0.88rem'
};

const qtyBtnStyle = {
    width: '28px',
    height: '28px',
    borderRadius: '8px',
    border: '1px solid rgba(255,255,255,0.15)',
    background: 'rgba(255,255,255,0.08)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer'
};

const bigQtyBtnStyle = {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    border: '1px solid rgba(255,255,255,0.18)',
    background: 'rgba(255,255,255,0.1)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer'
};

export default POSPage;
