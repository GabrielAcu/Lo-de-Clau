import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import './SalesManager.css';

const SalesManager = () => {
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showNewSale, setShowNewSale] = useState(false);
    const [customerInfo, setCustomerInfo] = useState({
        nombre: '',
        telefono: '',
        metodo_pago: 'efectivo'
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);

            // Cargar categorías activas y sus productos
            const { data: activeCats } = await supabase
                .from('categorias')
                .select('id')
                .eq('activa', true);

            const activeIds = (activeCats || []).map(c => c.id);
            let productsData = [];
            if (activeIds.length > 0) {
                const { data } = await supabase
                    .from('productos')
                    .select('*')
                    .in('categoria_id', activeIds)
                    .order('nombre');
                productsData = data || [];
            }

            // Cargar ventas recientes
            const { data: salesData } = await supabase
                .from('ventas')
                .select('*')
                .order('fecha', { ascending: false })
                .limit(20);

            setProducts(productsData || []);
            setSales(salesData || []);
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

    const removeFromCart = (productId) => {
        setCart(cart.filter(item => item.id !== productId));
    };

    const updateQuantity = (productId, newQuantity) => {
        if (newQuantity <= 0) {
            removeFromCart(productId);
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

            // Crear detalles de venta (esto dispara el trigger de descuento de stock)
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

            alert(`✅ Venta registrada!\n\nTotal: $${total.toFixed(2)}\nStock actualizado automáticamente`);

            // Limpiar
            setCart([]);
            setCustomerInfo({ nombre: '', telefono: '', metodo_pago: 'efectivo' });
            setShowNewSale(false);
            loadData();
        } catch (error) {
            console.error('Error completing sale:', error);
            alert('❌ Error al registrar la venta: ' + error.message);
        }
    };

    if (loading) {
        return <div className="sales-manager loading">Cargando...</div>;
    }

    return (
        <div className="sales-manager">
            <div className="manager-header">
                <div>
                    <h2>Registro de Ventas</h2>
                    <p className="subtitle">Registra ventas del mostrador y actualiza el inventario automáticamente</p>
                </div>
                <button className="btn-new-sale" onClick={() => setShowNewSale(!showNewSale)}>
                    {showNewSale ? '✕ Cancelar' : '+ Nueva Venta'}
                </button>
            </div>

            {showNewSale && (
                <div className="new-sale-section">
                    <div className="sale-grid">
                        {/* Productos disponibles */}
                        <div className="products-panel">
                            <h3>Productos Disponibles</h3>
                            <div className="products-list">
                                {products.map(product => (
                                    <div key={product.id} className="product-item" onClick={() => addToCart(product)}>
                                        <div className="product-info">
                                            <strong>{product.nombre}</strong>
                                            <span className="product-price">${product.precio}</span>
                                        </div>
                                        <button className="btn-add">+</button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Carrito */}
                        <div className="cart-panel">
                            <h3>Carrito de Venta</h3>

                            {cart.length > 0 ? (
                                <>
                                    <div className="cart-items">
                                        {cart.map(item => (
                                            <div key={item.id} className="cart-item">
                                                <div className="item-info">
                                                    <strong>{item.nombre}</strong>
                                                    <span className="item-price">${item.precio} c/u</span>
                                                </div>
                                                <div className="item-controls">
                                                    <button onClick={() => updateQuantity(item.id, item.cantidad - 1)}>-</button>
                                                    <span className="quantity">{item.cantidad}</span>
                                                    <button onClick={() => updateQuantity(item.id, item.cantidad + 1)}>+</button>
                                                    <button className="btn-remove" onClick={() => removeFromCart(item.id)}>🗑️</button>
                                                </div>
                                                <div className="item-subtotal">
                                                    ${(item.precio * item.cantidad).toFixed(2)}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="cart-total">
                                        <strong>Total:</strong>
                                        <span className="total-amount">${calculateTotal().toFixed(2)}</span>
                                    </div>

                                    <div className="customer-info">
                                        <h4>Información del Cliente (opcional)</h4>
                                        <input
                                            type="text"
                                            placeholder="Nombre"
                                            value={customerInfo.nombre}
                                            onChange={(e) => setCustomerInfo({ ...customerInfo, nombre: e.target.value })}
                                        />
                                        <input
                                            type="tel"
                                            placeholder="Teléfono"
                                            value={customerInfo.telefono}
                                            onChange={(e) => setCustomerInfo({ ...customerInfo, telefono: e.target.value })}
                                        />
                                        <select
                                            value={customerInfo.metodo_pago}
                                            onChange={(e) => setCustomerInfo({ ...customerInfo, metodo_pago: e.target.value })}
                                        >
                                            <option value="efectivo">Efectivo</option>
                                            <option value="tarjeta">Tarjeta</option>
                                            <option value="transferencia">Transferencia</option>
                                        </select>
                                    </div>

                                    <button className="btn-complete-sale" onClick={handleCompleteSale}>
                                        ✓ Completar Venta
                                    </button>
                                </>
                            ) : (
                                <div className="empty-cart">
                                    <p>El carrito está vacío</p>
                                    <p className="hint">Selecciona productos de la lista</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Historial de ventas */}
            <div className="sales-history">
                <h3>Ventas Recientes</h3>
                {sales.length > 0 ? (
                    <table className="sales-table">
                        <thead>
                            <tr>
                                <th>Fecha</th>
                                <th>Cliente</th>
                                <th>Método de Pago</th>
                                <th>Total</th>
                                <th>Estado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sales.map(sale => (
                                <tr key={sale.id}>
                                    <td>{new Date(sale.fecha).toLocaleString()}</td>
                                    <td>{sale.cliente_nombre || 'Anónimo'}</td>
                                    <td className="payment-method">{sale.metodo_pago}</td>
                                    <td className="sale-total">${sale.total.toFixed(2)}</td>
                                    <td>
                                        <span className="status-badge">{sale.estado}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <div className="empty-state">
                        <p>No hay ventas registradas</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SalesManager;
