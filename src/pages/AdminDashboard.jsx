import React, { useState, useEffect } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import { supabase } from '../lib/supabase'
import { Plus, Edit, Trash2, X, Upload, TrendingUp, Package, ShoppingBag, Menu } from 'lucide-react'
import PricingCalculator from '../components/admin/PricingCalculator'
import CategoryManager from '../components/admin/CategoryManager'
import RecipeManager from '../components/admin/RecipeManager'
import BaseRecipeManager from '../components/admin/BaseRecipeManager'
import PurchaseManager from '../components/admin/PurchaseManager'
import InventoryManager from '../components/admin/InventoryManager'
import SalesManager from '../components/admin/SalesManager'
import FinancialDashboard from '../components/admin/FinancialDashboard'
import ExpenseManager from '../components/admin/ExpenseManager'
import ExpansionAdvisor from '../components/admin/ExpansionAdvisor'
import ReportsManager from '../components/admin/ReportsManager'
import ExecutiveDashboard from '../components/admin/ExecutiveDashboard'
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
    const [baseRecipes, setBaseRecipes] = useState([])
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingProduct, setEditingProduct] = useState(null)

    // Form State
    const [formData, setFormData] = useState({
        nombre: '',
        descripcion: '',
        precio: '',
        categoria_id: '',
        imagen_url: '',
        receta_base_id: ''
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

        // Cargar recetas base
        const { data: baseRecipesData } = await supabase
            .from('recetas_base')
            .select('*')
            .order('nombre')
        if (baseRecipesData) setBaseRecipes(baseRecipesData)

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

    const handleEdit = (product) => {
        setEditingProduct(product)
        setFormData({
            nombre: product.nombre,
            descripcion: product.descripcion || '',
            precio: product.precio,
            categoria_id: product.categoria_id,
            imagen_url: product.imagen_url || '',
            receta_base_id: product.receta_base_id || ''
        })
        setIsModalOpen(true)
    }

    const handleAddNew = () => {
        setEditingProduct(null)
        setFormData({
            nombre: '',
            descripcion: '',
            precio: '',
            categoria_id: categories[0]?.id || '',
            imagen_url: '',
            receta_base_id: ''
        })
        setIsModalOpen(true)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const dataToSave = {
            ...formData,
            precio: parseFloat(formData.precio),
            receta_base_id: formData.receta_base_id || null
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
                <button className="admin-grid-item" onClick={() => setActiveView('recipes')}>
                    <div className="icon-wrapper">🍝</div>
                    <span>Recetas</span>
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


    const renderProducts = () => (
        <div className="fade-in">
            <div className="admin-header-actions">
                <h2>Gestión de Productos</h2>
                <button onClick={handleAddNew} className="btn-primary">
                    <Plus size={20} /> Nuevo Producto
                </button>
            </div>
            {/* Desktop Table View */}
            <div className="products-table-container desktop-only-table">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Producto</th>
                            <th>Categoría</th>
                            <th>Precio</th>
                            <th className="text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map(product => (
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
                                <td className="font-bold">${product.precio}</td>
                                <td className="text-right">
                                    <button onClick={() => handleEdit(product)} className="action-btn edit" title="Editar"><Edit size={18} /></button>
                                    <button onClick={() => handleDelete(product.id)} className="action-btn delete" title="Eliminar"><Trash2 size={18} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card View */}
            <div className="mobile-products-list">
                {products.length > 0 ? (
                    products.map(product => (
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
                                <div className="product-price-small">${product.precio}</div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="empty-state">
                        <p>No hay productos registrados.</p>
                    </div>
                )}
            </div>
        </div>
    )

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
                    Selecciona un producto para calcular su precio sugerido basado en los costos de insumos.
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

    const renderRecipes = () => (
        <div className="fade-in">
            <RecipeManager />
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

    const renderBaseRecipes = () => (
        <div className="fade-in">
            <BaseRecipeManager />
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
                    {activeView === 'orders' && renderOrders()}
                    {/* Sales View removed as redundant */}
                    {activeView === 'products' && renderProducts()}
                    {activeView === 'recipes' && renderRecipes()}
                    {activeView === 'base_recipes' && renderBaseRecipes()}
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

                            {/* Selector de Receta Base */}
                            <select
                                value={formData.receta_base_id}
                                onChange={e => setFormData({ ...formData, receta_base_id: e.target.value })}
                                style={{ marginBottom: '15px' }}
                            >
                                <option value="">🍕 Sin receta base (opcional)</option>
                                {baseRecipes.map(recipe => (
                                    <option key={recipe.id} value={recipe.id}>
                                        {recipe.nombre} (Rinde: {recipe.rendimiento})
                                    </option>
                                ))}
                            </select>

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
