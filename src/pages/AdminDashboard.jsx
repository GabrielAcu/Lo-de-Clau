import React, { useState, useEffect } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import { supabase } from '../lib/supabase'
import { Plus, Edit, Trash2, X, Upload, TrendingUp, Package, ShoppingBag, Menu } from 'lucide-react'
import PricingCalculator from '../components/admin/PricingCalculator'
import CategoryManager from '../components/admin/CategoryManager'
import PurchaseManager from '../components/admin/PurchaseManager'
import InventoryManager from '../components/admin/InventoryManager'
import SalesManager from '../components/admin/SalesManager'
import FinancialDashboard from '../components/admin/FinancialDashboard'
import ExpenseManager from '../components/admin/ExpenseManager'
import ExpansionAdvisor from '../components/admin/ExpansionAdvisor'
import ReportsManager from '../components/admin/ReportsManager'
import ExecutiveDashboard from '../components/admin/ExecutiveDashboard'
import OrdersManager from '../components/admin/OrdersManager'
import { useToast } from '../context/ToastContext'

const AdminDashboard = ({ initialView = null, mobileEmbedded = false, onBackToPOS = null }) => {
    // Si no se provee vista inicial, usamos 'grid_menu' para móviles y 'dashboard' para escritorio
    // Usamos useEffect para asegurar que esto se ejecute en el cliente
    const [activeView, setActiveView] = useState('grid_menu');

    useEffect(() => {
        if (initialView) {
            setActiveView(initialView);
        } else {
            setActiveView(window.innerWidth <= 992 ? 'grid_menu' : 'dashboard');
        }
    }, [initialView]);
    const [products, setProducts] = useState([])
    const [categories, setCategories] = useState([])
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingProduct, setEditingProduct] = useState(null)
    const [selectedProdCategory, setSelectedProdCategory] = useState('all')
    const [productSearch, setProductSearch] = useState('')

    // Form State
    const [formData, setFormData] = useState({
        nombre: '',
        descripcion: '',
        precio: '',
        costo_produccion: '',
        categoria_id: '',
        imagen_url: '',
        disponible: true
    })
    const toast = useToast()

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        setLoading(true)
        const { data: prodData } = await supabase.from('productos').select('*, categorias(nombre)').order('id')
        const { data: catData } = await supabase.from('categorias').select('*')
        const { data: ordData } = await supabase
            .from('ventas')
            .select('*')
            .order('created_at', { ascending: false })

        if (prodData) setProducts(prodData)
        if (ordData) {
            // Transform ventas to match expected structure if needed, or adjust render
            // Ventas has 'detalles' JSONB which contains items. 
            // The render expects order.productos (array).
            // We need to map 'ventas' to the shape expected by renderOrders
            const formattedOrders = ordData.map(v => ({
                id: v.id,
                created_at: v.created_at,
                total: v.total,
                estado: v.estado,
                profiles: { nombre: v.cliente_nombre || 'Cliente Final', telefono: v.cliente_telefono },
                productos: v.detalles?.items || []
            }))
            setOrders(formattedOrders)
        }
        if (catData) setCategories(catData)

        setLoading(false)
    }



    const handleDelete = async (id) => {
        if (!confirm('¿Estás seguro de eliminar este producto?')) return
        const { error } = await supabase.from('productos').delete().eq('id', id)
        if (!error) {
            toast.success('Producto eliminado correctamente')
            fetchData()
        } else {
            toast.error('Error al eliminar producto')
        }
    }

    const handleToggleProductDisponible = async (product) => {
        const nextVal = product.disponible === false ? true : false
        const { error } = await supabase
            .from('productos')
            .update({ disponible: nextVal })
            .eq('id', product.id)

        if (!error) {
            setProducts(prev => prev.map(p => p.id === product.id ? { ...p, disponible: nextVal } : p))
            toast.success(nextVal ? `✅ ${product.nombre} ahora está DISPONIBLE` : `🔴 ${product.nombre} marcado como ¡MUY PRONTO!`)
        } else {
            toast.error('Error al cambiar disponibilidad')
        }
    }

    const handleEdit = (product) => {
        setEditingProduct(product)
        setFormData({
            nombre: product.nombre,
            descripcion: product.descripcion || '',
            precio: product.precio,
            costo_produccion: product.costo_produccion || '',
            categoria_id: product.categoria_id,
            imagen_url: product.imagen_url || '',
            disponible: product.disponible !== false
        })
        setIsModalOpen(true)
    }

    const handleAddNew = () => {
        setEditingProduct(null)
        setFormData({
            nombre: '',
            descripcion: '',
            precio: '',
            costo_produccion: '',
            categoria_id: categories[0]?.id || '',
            imagen_url: '',
            disponible: true
        })
        setIsModalOpen(true)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const costoNum = formData.costo_produccion ? parseFloat(formData.costo_produccion) : 0
        const precioSugerido = costoNum > 0 ? Math.ceil((costoNum / 0.4) / 50) * 50 : 0
        const dataToSave = {
            ...formData,
            precio: parseFloat(formData.precio),
            costo_produccion: costoNum,
            precio_sugerido: precioSugerido,
            disponible: formData.disponible !== false
        }

        if (editingProduct) {
            await supabase.from('productos').update(dataToSave).eq('id', editingProduct.id)
            toast.success('Producto actualizado correctamente')
        } else {
            await supabase.from('productos').insert(dataToSave)
            toast.success('Producto creado correctamente')
        }

        setIsModalOpen(false)
        fetchData()
    }

    // Views
    const renderGridMenu = () => (
        <div className="grid-menu-container fade-in">
            <h2>Panel de Administración</h2>
            <div className="admin-grid-menu">
                <button className="admin-grid-item" onClick={() => setActiveView('financial_dashboard')}>
                    <div className="icon-wrapper">💰</div>
                    <span>Finanzas</span>
                </button>
                <button className="admin-grid-item" onClick={() => setActiveView('expenses')}>
                    <div className="icon-wrapper">🧾</div>
                    <span>Gastos</span>
                </button>
                <button className="admin-grid-item" onClick={() => setActiveView('reports')}>
                    <div className="icon-wrapper">📊</div>
                    <span>Reportes</span>
                </button>
                <button className="admin-grid-item" onClick={() => setActiveView('products')}>
                    <Package size={32} color="#667eea" />
                    <span>Productos</span>
                </button>
                <button className="admin-grid-item" onClick={() => setActiveView('categories')}>
                    <Menu size={32} color="#764ba2" />
                    <span>Categorías</span>
                </button>
                <button className="admin-grid-item" onClick={() => setActiveView('pricing')}>
                    <TrendingUp size={32} color="#007bff" />
                    <span>Precios</span>
                </button>
                <button className="admin-grid-item" onClick={() => setActiveView('inventory')}>
                    <div className="icon-wrapper">📦</div>
                    <span>Stock</span>
                </button>
                <button className="admin-grid-item" onClick={() => setActiveView('purchases')}>
                    <ShoppingBag size={32} color="#58c762" />
                    <span>Compras</span>
                </button>
                <button className="admin-grid-item" onClick={() => setActiveView('orders')}>
                    <div className="icon-wrapper">🛍️</div>
                    <span>Pedidos</span>
                </button>
            </div>
        </div>
    )

    const renderDashboard = () => (
        <div className="dashboard-grid">
            {/* Metric cards kept as useful info inside the 'Reportes' or Dashboard view */}
            <div className="metric-card">
                <div className="metric-icon"><Package color="#e44d26" /></div>
                <div className="metric-info">
                    <h3>Total Productos</h3>
                    <p>{products.length}</p>
                </div>
            </div>
            <div className="metric-card">
                <div className="metric-icon"><ShoppingBag color="#58c762" /></div>
                <div className="metric-info">
                    <h3>Pedidos Hoy</h3>
                    <p>{orders.filter(o => new Date(o.created_at).toDateString() === new Date().toDateString()).length}</p>
                </div>
            </div>
            <div className="metric-card">
                <div className="metric-icon"><TrendingUp color="#007bff" /></div>
                <div className="metric-info">
                    <h3>Ingresos Hoy</h3>
                    <p>$0</p>
                </div>
            </div>
        </div>
    )



    const renderOrders = () => (
        <div className="fade-in">
            <div className="admin-header-actions">
                <h2>Pedidos Recientes</h2>

            </div>

            {/* Desktop Table View */}
            <div className="products-table-container desktop-only-table">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Cliente</th>
                            <th>Total</th>
                            <th>Estado</th>
                            <th>Detalle</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.length > 0 ? (
                            orders.map(order => (
                                <tr key={order.id}>
                                    <td>#{order.id}</td>
                                    <td>
                                        <div className="font-bold">{order.profiles?.nombre || 'Usuario'}</div>
                                        <div className="text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString()}</div>
                                    </td>
                                    <td className="font-bold">${order.total}</td>
                                    <td>
                                        <span className={`badge ${order.estado === 'pendiente' ? 'badge-warning' : 'badge-success'}`}>
                                            {order.estado}
                                        </span>
                                    </td>
                                    <td style={{ maxWidth: '300px' }}>
                                        <div className="text-sm text-gray-400">
                                            {order.productos.map(p => `${p.quantity}x ${p.nombre}`).join(', ')}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr><td colSpan="5" className="text-center p-4">No hay pedidos registrados.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card View */}
            <div className="mobile-orders-list">
                {orders.length > 0 ? (
                    orders.map(order => (
                        <div key={order.id} className="mobile-order-card">
                            <div className="order-card-header">
                                <span className="order-id">#{order.id}</span>
                                <span className={`badge ${order.estado === 'pendiente' ? 'badge-warning' : 'badge-success'}`}>
                                    {order.estado}
                                </span>
                            </div>
                            <div className="order-card-body">
                                <div className="order-info">
                                    <strong>{order.profiles?.nombre || 'Usuario'}</strong>
                                    <span className="order-date">{new Date(order.created_at).toLocaleDateString()}</span>
                                </div>
                                <div className="order-items">
                                    {order.productos.map(p => `${p.quantity}x ${p.nombre}`).join(', ')}
                                </div>
                                <div className="order-total">
                                    Total: ${order.total}
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="empty-state">
                        <p>No hay pedidos registrados.</p>
                    </div>
                )}
            </div>
        </div>
    )


    const handleBulkCategoryDisponible = async (categoryId, nextVal) => {
        const { error } = await supabase
            .from('productos')
            .update({ disponible: nextVal })
            .eq('categoria_id', Number(categoryId))

        if (!error) {
            setProducts(prev => prev.map(p => String(p.categoria_id) === String(categoryId) ? { ...p, disponible: nextVal } : p))
            toast.success(nextVal ? '✅ Todos los productos de esta categoría quedaron DISPONIBLES' : '🔴 Todos los productos de esta categoría marcados como ¡MUY PRONTO!')
        } else {
            toast.error('Error al actualizar los productos')
        }
    }

    const renderProducts = () => {
        const filteredProducts = products.filter(p => {
            const matchCat = selectedProdCategory === 'all' || String(p.categoria_id) === selectedProdCategory
            const q = productSearch.trim().toLowerCase()
            const matchSearch = !q || p.nombre.toLowerCase().includes(q)
            return matchCat && matchSearch
        })

        return (
        <div className="fade-in">
            <div className="admin-header-actions">
                <h2>Gestión de Productos ({filteredProducts.length})</h2>
                <button onClick={handleAddNew} className="btn-primary">
                    <Plus size={20} /> Nuevo Producto
                </button>
            </div>

            {/* Filtro por categoría + buscador para evitar scroll infinito */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px', background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    <button
                        type="button"
                        onClick={() => setSelectedProdCategory('all')}
                        style={{
                            padding: '6px 12px',
                            borderRadius: '999px',
                            border: selectedProdCategory === 'all' ? '1px solid #e44d26' : '1px solid rgba(255,255,255,0.14)',
                            background: selectedProdCategory === 'all' ? '#e44d26' : 'rgba(255,255,255,0.06)',
                            color: '#fff',
                            fontSize: '0.82rem',
                            fontWeight: 700,
                            cursor: 'pointer'
                        }}
                    >
                        Todas ({products.length})
                    </button>
                    {categories.map(cat => {
                        const count = products.filter(p => String(p.categoria_id) === String(cat.id)).length
                        const active = selectedProdCategory === String(cat.id)
                        return (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => setSelectedProdCategory(String(cat.id))}
                                style={{
                                    padding: '6px 12px',
                                    borderRadius: '999px',
                                    border: active ? '1px solid #e44d26' : '1px solid rgba(255,255,255,0.14)',
                                    background: active ? '#e44d26' : 'rgba(255,255,255,0.06)',
                                    color: '#fff',
                                    fontSize: '0.82rem',
                                    fontWeight: 700,
                                    cursor: 'pointer'
                                }}
                            >
                                {cat.nombre} ({count})
                            </button>
                        )
                    })}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                    <input
                        type="text"
                        placeholder="Buscar producto por nombre..."
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        style={{
                            flex: '1 1 220px',
                            padding: '9px 12px',
                            borderRadius: '10px',
                            border: '1px solid rgba(255,255,255,0.16)',
                            background: '#1c1c20',
                            color: '#fff',
                            fontSize: '0.9rem'
                        }}
                    />

                    {selectedProdCategory !== 'all' && (
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            <button
                                type="button"
                                onClick={() => handleBulkCategoryDisponible(selectedProdCategory, true)}
                                style={{
                                    padding: '8px 12px',
                                    borderRadius: '10px',
                                    border: '1px solid rgba(74, 222, 128, 0.4)',
                                    background: 'rgba(74, 222, 128, 0.15)',
                                    color: '#4ade80',
                                    fontSize: '0.78rem',
                                    fontWeight: 700,
                                    cursor: 'pointer'
                                }}
                            >
                                ✅ Activar todos
                            </button>
                            <button
                                type="button"
                                onClick={() => handleBulkCategoryDisponible(selectedProdCategory, false)}
                                style={{
                                    padding: '8px 12px',
                                    borderRadius: '10px',
                                    border: '1px solid rgba(239, 68, 68, 0.45)',
                                    background: 'rgba(239, 68, 68, 0.15)',
                                    color: '#f87171',
                                    fontSize: '0.78rem',
                                    fontWeight: 700,
                                    cursor: 'pointer'
                                }}
                            >
                                🔴 Poner "¡Muy Pronto!" a todos
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Desktop Table View */}
            <div className="products-table-container desktop-only-table">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Producto</th>
                            <th>Categoría</th>
                            <th>Estado</th>
                            <th>Precio</th>
                            <th className="text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredProducts.map(product => {
                            const isDisp = product.disponible !== false
                            return (
                            <tr key={product.id}>
                                <td>
                                    <div className="product-cell">
                                        {/* Placeholder image if none */}
                                        <div className="product-thumb">
                                            {product.imagen_url ? <img src={product.imagen_url} alt="" /> : <Package size={16} />}
                                        </div>
                                        <div>
                                            <div className="product-name">{product.nombre}</div>
                                            <div className="product-desc">{product.descripcion}</div>
                                        </div>
                                    </div>
                                </td>
                                <td><span className="badge">{product.categorias?.nombre}</span></td>
                                <td>
                                    <button
                                        type="button"
                                        onClick={() => handleToggleProductDisponible(product)}
                                        style={{
                                            padding: '5px 10px',
                                            borderRadius: '999px',
                                            border: isDisp ? '1px solid rgba(74, 222, 128, 0.4)' : '1px solid rgba(239, 68, 68, 0.5)',
                                            background: isDisp ? 'rgba(74, 222, 128, 0.15)' : 'rgba(239, 68, 68, 0.18)',
                                            color: isDisp ? '#4ade80' : '#f87171',
                                            fontWeight: 700,
                                            fontSize: '0.76rem',
                                            cursor: 'pointer'
                                        }}
                                        title="Tocá para cambiar entre Disponible y ¡Muy Pronto!"
                                    >
                                        {isDisp ? '✅ Disponible' : '🔴 ¡Muy Pronto!'}
                                    </button>
                                </td>
                                <td className="font-bold">${product.precio}</td>
                                <td className="text-right">
                                    <button onClick={() => handleEdit(product)} className="action-btn edit" title="Editar"><Edit size={18} /></button>
                                    <button onClick={() => handleDelete(product.id)} className="action-btn delete" title="Eliminar"><Trash2 size={18} /></button>
                                </td>
                            </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card View */}
            <div className="mobile-products-list">
                {filteredProducts.length > 0 ? (
                    filteredProducts.map(product => (
                        <div key={product.id} className="mobile-product-card">
                            <div className="product-card-header">
                                <div className="product-thumb-small">
                                    {product.imagen_url ? <img src={product.imagen_url} alt="" /> : <Package size={20} />}
                                </div>
                                <div className="product-info-small">
                                    <span className="product-name-small">{product.nombre}</span>
                                    <span className="badge-small">{product.categorias?.nombre}</span>
                                </div>
                                <div className="product-actions-small">
                                    <button onClick={() => handleEdit(product)} className="action-btn edit"><Edit size={18} /></button>
                                    <button onClick={() => handleDelete(product.id)} className="action-btn delete"><Trash2 size={18} /></button>
                                </div>
                            </div>
                            <div className="product-card-body">
                                <p className="product-desc-small">{product.descripcion || 'Sin descripción'}</p>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                                    <div className="product-price-small">${product.precio}</div>
                                    <button
                                        type="button"
                                        onClick={() => handleToggleProductDisponible(product)}
                                        style={{
                                            padding: '5px 10px',
                                            borderRadius: '999px',
                                            border: product.disponible !== false ? '1px solid rgba(74, 222, 128, 0.4)' : '1px solid rgba(239, 68, 68, 0.5)',
                                            background: product.disponible !== false ? 'rgba(74, 222, 128, 0.15)' : 'rgba(239, 68, 68, 0.18)',
                                            color: product.disponible !== false ? '#4ade80' : '#f87171',
                                            fontWeight: 700,
                                            fontSize: '0.75rem',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        {product.disponible !== false ? '✅ Disponible' : '🔴 ¡Muy Pronto!'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="empty-state">
                        <p>No hay productos en esta vista.</p>
                    </div>
                )}
            </div>
        </div>
        )
    }

    const renderMenu = () => (
        <div className="fade-in centered-placeholder">
            <h2>Editor de Menú del Día</h2>
            <p>Próximamente... aquí podrás seleccionar los platos destacados.</p>
        </div>
    )

    const renderPricing = () => (
        <div className="fade-in">
            <div className="admin-header-actions">
                <h2>Calculadora de Precios</h2>
            </div>
            <div className="pricing-section">
                <p className="section-description">
                    Selecciona un producto para definir su costo de producción y calcular el precio sugerido con margen mínimo del 60%.
                </p>
                {products.length > 0 ? (
                    <div className="product-selector">
                        <label>Selecciona un producto:</label>
                        <select
                            onChange={(e) => {
                                const productId = e.target.value;
                                if (productId) {
                                    const selectedProduct = products.find(p => p.id === parseInt(productId));
                                    if (selectedProduct) {
                                        setEditingProduct(selectedProduct);
                                    }
                                }
                            }}
                            className="product-select"
                        >
                            <option value="">-- Selecciona un producto --</option>
                            {products.map(product => (
                                <option key={product.id} value={product.id}>
                                    {product.nombre} - ${product.precio}
                                </option>
                            ))}
                        </select>
                    </div>
                ) : (
                    <p>No hay productos disponibles. Crea productos primero.</p>
                )}

                {editingProduct && (
                    <div className="pricing-calculator-wrapper">
                        <PricingCalculator
                            productId={editingProduct.id}
                            onPriceUpdate={() => {
                                fetchData();
                                setEditingProduct(null);
                            }}
                        />
                    </div>
                )}
            </div>
        </div>
    )

    const renderCategories = () => (
        <div className="fade-in">
            <CategoryManager />
        </div>
    )

    const renderPurchases = () => (
        <div className="fade-in">
            <PurchaseManager />
        </div>
    )

    const renderInventory = () => (
        <div className="fade-in">
            <InventoryManager />
        </div>
    )

    const renderSales = () => (
        <div className="fade-in">
            <SalesManager />
        </div>
    )

    return (
        <div className={`admin-layout ${mobileEmbedded ? 'embedded' : ''}`}>
            {(!mobileEmbedded || onBackToPOS) && (
                <AdminSidebar
                    activeView={activeView}
                    setActiveView={setActiveView}
                    isOpen={isSidebarOpen}
                    onClose={() => setIsSidebarOpen(false)}
                    onBackToPOS={onBackToPOS}
                />
            )}

            <main className="admin-main-content">
                {!mobileEmbedded && (
                    <header className="mobile-admin-header">
                        <h2>Panel de Control</h2>
                        <button className="admin-menu-toggle" onClick={() => setIsSidebarOpen(true)}>
                            <Menu size={24} />
                        </button>
                    </header>
                )}

                <div className="content-wrapper">
                    {activeView === 'grid_menu' && renderGridMenu()}
                    {activeView === 'dashboard' && <ExecutiveDashboard setActiveView={setActiveView} />}
                    {activeView === 'financial_dashboard' && (
                        <div>
                            <FinancialDashboard />
                            <ExpansionAdvisor />
                        </div>
                    )}
                    {activeView === 'expenses' && <ExpenseManager />}
                    {activeView === 'orders' && <OrdersManager />}
                    {/* Sales View removed as redundant */}
                    {activeView === 'products' && renderProducts()}
                    {activeView === 'inventory' && renderInventory()}
                    {activeView === 'purchases' && renderPurchases()}
                    {activeView === 'pricing' && renderPricing()}
                    {activeView === 'categories' && renderCategories()}
                    {activeView === 'reports' && <ReportsManager />}
                    {activeView === 'menu' && renderMenu()}
                </div>
            </main>

            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-card">
                        <button onClick={() => setIsModalOpen(false)} className="modal-close"><X /></button>
                        <h2>{editingProduct ? 'Editar Producto' : 'Nuevo Producto'}</h2>

                        <form onSubmit={handleSubmit} className="admin-form">
                            <input
                                placeholder="Nombre del Producto"
                                value={formData.nombre}
                                onChange={e => setFormData({ ...formData, nombre: e.target.value })}
                                required
                            />
                            <textarea
                                placeholder="Descripción"
                                value={formData.descripcion}
                                onChange={e => setFormData({ ...formData, descripcion: e.target.value })}
                            />
                            <div className="form-row">
                                <select
                                    value={formData.categoria_id}
                                    onChange={e => setFormData({ ...formData, categoria_id: e.target.value })}
                                    required
                                >
                                    <option value="">Categoría</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                                    ))}
                                </select>
                                <input
                                    type="number"
                                    placeholder="Precio de Venta"
                                    value={formData.precio}
                                    onChange={e => setFormData({ ...formData, precio: e.target.value })}
                                    required
                                />
                            </div>

                            <input
                                type="number"
                                step="50"
                                min="0"
                                placeholder="Costo estimado por unidad (ej: 3000) — te calculamos el 60%"
                                value={formData.costo_produccion}
                                onChange={e => setFormData({ ...formData, costo_produccion: e.target.value })}
                                style={{ marginBottom: '10px' }}
                            />

                            {/* Semáforo de margen 60% en vivo */}
                            {(() => {
                                const costo = parseFloat(formData.costo_produccion) || 0
                                const precio = parseFloat(formData.precio) || 0
                                if (costo <= 0) return null
                                const sugerido60 = Math.ceil((costo / 0.4) / 50) * 50
                                const margen = precio > 0 ? ((precio - costo) / precio) * 100 : 0
                                const ganancia = precio - costo
                                const color = margen >= 60 ? '#4ade80' : margen >= 50 ? '#fbbf24' : '#f87171'
                                return (
                                    <div style={{
                                        padding: '10px 12px',
                                        borderRadius: '10px',
                                        background: 'rgba(255,255,255,0.05)',
                                        border: `1px solid ${color}`,
                                        marginBottom: '12px',
                                        fontSize: '0.82rem',
                                        color: '#e5e7eb'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                            <span>💡 Precio sugerido (60%): <strong style={{ color: '#f5a623' }}>${sugerido60.toLocaleString('es-AR')}</strong></span>
                                            <button
                                                type="button"
                                                onClick={() => setFormData({ ...formData, precio: String(sugerido60) })}
                                                style={{
                                                    padding: '4px 10px',
                                                    borderRadius: '8px',
                                                    border: 'none',
                                                    background: '#e44d26',
                                                    color: '#fff',
                                                    fontWeight: 700,
                                                    fontSize: '0.76rem',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                Usar ${sugerido60.toLocaleString('es-AR')}
                                            </button>
                                        </div>
                                        {precio > 0 && (
                                            <div style={{ marginTop: '6px', color, fontWeight: 700 }}>
                                                {margen >= 60
                                                    ? `✅ Excelente margen: ${margen.toFixed(1)}% (ganás $${ganancia.toLocaleString('es-AR')} c/u)`
                                                    : margen >= 50
                                                        ? `⚠️ Margen justo: ${margen.toFixed(1)}% (debajo del 60% — ganás $${ganancia.toLocaleString('es-AR')} c/u)`
                                                        : `❌ Margen bajo: ${margen.toFixed(1)}% — subí el precio al menos a $${sugerido60.toLocaleString('es-AR')}`}
                                            </div>
                                        )}
                                    </div>
                                )
                            })()}

                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', fontSize: '0.88rem', color: '#e5e7eb', cursor: 'pointer' }}>
                                <input
                                    type="checkbox"
                                    checked={formData.disponible === false}
                                    onChange={e => setFormData({ ...formData, disponible: !e.target.checked })}
                                    style={{ width: '18px', height: '18px' }}
                                />
                                <span>🔴 Mostrar con sello <strong>"¡MUY PRONTO!"</strong> (no se puede pedir todavía)</span>
                            </label>

                            <input
                                placeholder="URL de Imagen (Ej: https://...)"
                                value={formData.imagen_url}
                                onChange={e => setFormData({ ...formData, imagen_url: e.target.value })}
                            />
                            <button type="submit" className="btn-submit">
                                {editingProduct ? 'Actualizar' : 'Crear Producto'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default AdminDashboard
