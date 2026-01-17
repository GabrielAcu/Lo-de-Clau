import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import './PurchaseManager.css';

const PurchaseManager = () => {
    const [ingredients, setIngredients] = useState([]);
    const [purchases, setPurchases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        insumo_id: '',
        cantidad: '',
        costo_total: '',
        proveedor: '',
        fecha: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);

            // Cargar insumos
            const { data: ingredientsData } = await supabase
                .from('insumos')
                .select('*')
                .order('nombre');

            // Cargar compras recientes
            const { data: purchasesData } = await supabase
                .from('compras')
                .select(`
          *,
          insumos (
            nombre,
            unidad
          )
        `)
                .order('fecha', { ascending: false })
                .limit(50);

            setIngredients(ingredientsData || []);
            setPurchases(purchasesData || []);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.insumo_id || !formData.cantidad || !formData.costo_total) {
            alert('Por favor completa todos los campos obligatorios');
            return;
        }

        try {
            const cantidad = parseFloat(formData.cantidad);
            const costoTotal = parseFloat(formData.costo_total);
            const costoUnitario = costoTotal / cantidad;
            const insumoId = parseInt(formData.insumo_id);

            // Obtener información del insumo
            const { data: insumo } = await supabase
                .from('insumos')
                .select('nombre, stock_actual')
                .eq('id', insumoId)
                .single();

            if (!insumo) {
                throw new Error('Insumo no encontrado');
            }

            // 1. Registrar la compra
            const { error: compraError } = await supabase
                .from('compras')
                .insert({
                    insumo_id: insumoId,
                    cantidad: cantidad,
                    costo_total: costoTotal,
                    costo_unitario: costoUnitario,
                    proveedor: formData.proveedor || null,
                    fecha: formData.fecha
                });

            if (compraError) throw compraError;

            // 2. Actualizar stock y costo unitario del insumo
            const nuevoStock = insumo.stock_actual + cantidad;
            const { error: stockError } = await supabase
                .from('insumos')
                .update({
                    stock_actual: nuevoStock,
                    costo_unitario: costoUnitario
                })
                .eq('id', insumoId);

            if (stockError) throw stockError;

            // 3. Registrar automáticamente como gasto
            const { error: gastoError } = await supabase
                .from('gastos')
                .insert({
                    categoria: '🌾 Insumos',
                    descripcion: `Compra de ${insumo.nombre}`,
                    monto: costoTotal,
                    fecha: formData.fecha,
                    proveedor: formData.proveedor || null,
                    notas: `Compra de ${cantidad} unidades a $${costoUnitario.toFixed(2)} c/u`
                });

            if (gastoError) throw gastoError;

            alert('✅ Compra registrada exitosamente!\n\n' +
                `📦 Stock actualizado: ${insumo.stock_actual} → ${nuevoStock}\n` +
                `💰 Costo unitario: $${costoUnitario.toFixed(2)}\n` +
                `📊 Registrado como gasto: $${costoTotal.toFixed(2)}`);

            setShowModal(false);
            setFormData({
                insumo_id: '',
                cantidad: '',
                costo_total: '',
                proveedor: '',
                fecha: new Date().toISOString().split('T')[0]
            });

            loadData();
        } catch (error) {
            console.error('Error registering purchase:', error);
            alert('❌ Error al registrar la compra: ' + error.message);
        }
    };

    const handleDelete = async (purchaseId) => {
        if (!confirm('¿Eliminar este registro de compra?\n\nNOTA: Esto NO revertirá el stock ni el costo unitario.')) {
            return;
        }

        try {
            const { error } = await supabase
                .from('compras')
                .delete()
                .eq('id', purchaseId);

            if (error) throw error;

            alert('✅ Registro eliminado');
            loadData();
        } catch (error) {
            console.error('Error deleting purchase:', error);
            alert('❌ Error al eliminar');
        }
    };

    const getIngredientName = (id) => {
        const ing = ingredients.find(i => i.id === parseInt(id));
        return ing ? `${ing.nombre} (${ing.unidad})` : '';
    };

    if (loading) {
        return <div className="purchase-manager loading">Cargando...</div>;
    }

    return (
        <div className="purchase-manager">
            <div className="manager-header">
                <div>
                    <h2>Registro de Compras</h2>
                    <p className="subtitle">Registra tus compras de ingredientes y el sistema actualizará automáticamente los costos</p>
                </div>
                <button className="btn-new-purchase" onClick={() => setShowModal(true)}>
                    + Nueva Compra
                </button>
            </div>

            {/* Tabla de compras recientes */}
            <div className="purchases-table-container">
                <h3>Compras Recientes</h3>
                {purchases.length > 0 ? (
                    <>
                        <table className="purchases-table desktop-only-table">
                            <thead>
                                <tr>
                                    <th>Fecha</th>
                                    <th>Ingrediente</th>
                                    <th>Cantidad</th>
                                    <th>Costo Total</th>
                                    <th>Costo Unitario</th>
                                    <th>Proveedor</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {purchases.map(purchase => (
                                    <tr key={purchase.id}>
                                        <td>{new Date(purchase.fecha).toLocaleDateString()}</td>
                                        <td>
                                            <strong>{purchase.insumos?.nombre}</strong>
                                        </td>
                                        <td>{purchase.cantidad} {purchase.insumos?.unidad}</td>
                                        <td className="cost-total">${purchase.costo_total.toFixed(2)}</td>
                                        <td className="cost-unit">
                                            ${purchase.costo_unitario.toFixed(2)}/{purchase.insumos?.unidad}
                                        </td>
                                        <td>{purchase.proveedor || '-'}</td>
                                        <td>
                                            <button
                                                className="btn-delete-small"
                                                onClick={() => handleDelete(purchase.id)}
                                                title="Eliminar registro"
                                            >
                                                🗑️
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {/* Mobile Card View */}
                        <div className="mobile-purchases-list">
                            {purchases.map(purchase => (
                                <div key={purchase.id} className="mobile-purchase-card">
                                    <div className="purchase-card-header">
                                        <div className="purchase-ingredient">
                                            <strong>{purchase.insumos?.nombre}</strong>
                                            <span className="purchase-date">{new Date(purchase.fecha).toLocaleDateString()}</span>
                                        </div>
                                        <div className="purchase-total">
                                            ${purchase.costo_total.toFixed(2)}
                                        </div>
                                    </div>
                                    <div className="purchase-card-body">
                                        <div className="purchase-details">
                                            <span>Cant: {purchase.cantidad} {purchase.insumos?.unidad}</span>
                                            <span>Unit: ${purchase.costo_unitario.toFixed(2)}</span>
                                        </div>
                                        {purchase.proveedor && (
                                            <div className="purchase-provider">
                                                Pro: {purchase.proveedor}
                                            </div>
                                        )}
                                        <div className="purchase-actions">
                                            <button
                                                className="btn-delete-mobile"
                                                onClick={() => handleDelete(purchase.id)}
                                            >
                                                Eliminar
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="empty-state">
                        <p>📦 No hay compras registradas</p>
                        <p className="hint">Registra tu primera compra para comenzar a calcular costos automáticamente</p>
                    </div>
                )}
            </div>

            {/* Costos actuales de ingredientes */}
            <div className="current-costs">
                <h3>Costos Actuales de Ingredientes</h3>
                <div className="costs-grid">
                    {ingredients.map(ing => (
                        <div key={ing.id} className="cost-card">
                            <div className="cost-card-header">
                                <span className="ingredient-name">{ing.nombre}</span>
                                <span className="stock-badge">
                                    Stock: {ing.stock_actual} {ing.unidad}
                                </span>
                            </div>
                            <div className="cost-card-body">
                                <div className="cost-value">
                                    ${ing.costo_unitario ? ing.costo_unitario.toFixed(2) : '0.00'}
                                    <span className="unit">/{ing.unidad}</span>
                                </div>
                                {ing.proveedor && (
                                    <div className="provider">Proveedor: {ing.proveedor}</div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Modal para nueva compra */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Registrar Nueva Compra</h3>
                            <button className="btn-close" onClick={() => setShowModal(false)}>✕</button>
                        </div>

                        <form onSubmit={handleSubmit} className="purchase-form">
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Ingrediente *</label>
                                    <select
                                        value={formData.insumo_id}
                                        onChange={(e) => setFormData({ ...formData, insumo_id: e.target.value })}
                                        required
                                    >
                                        <option value="">-- Selecciona un ingrediente --</option>
                                        {ingredients.map(ing => (
                                            <option key={ing.id} value={ing.id}>
                                                {ing.nombre} ({ing.unidad}) - Stock actual: {ing.stock_actual} {ing.unidad}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Fecha *</label>
                                    <input
                                        type="date"
                                        value={formData.fecha}
                                        onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Cantidad Comprada *</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        placeholder="Ej: 25"
                                        value={formData.cantidad}
                                        onChange={(e) => setFormData({ ...formData, cantidad: e.target.value })}
                                        required
                                    />
                                    <small className="hint">
                                        {formData.insumo_id && `En ${getIngredientName(formData.insumo_id).split('(')[1]?.replace(')', '')}`}
                                    </small>
                                </div>

                                <div className="form-group">
                                    <label>Costo Total *</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        placeholder="Ej: 10000"
                                        value={formData.costo_total}
                                        onChange={(e) => setFormData({ ...formData, costo_total: e.target.value })}
                                        required
                                    />
                                    <small className="hint">Precio total que pagaste</small>
                                </div>
                            </div>

                            {formData.cantidad && formData.costo_total && (
                                <div className="calculation-preview">
                                    <div className="preview-label">Costo Unitario Calculado:</div>
                                    <div className="preview-value">
                                        ${(parseFloat(formData.costo_total) / parseFloat(formData.cantidad)).toFixed(2)}
                                        {formData.insumo_id && `/${getIngredientName(formData.insumo_id).split('(')[1]?.replace(')', '')}`}
                                    </div>
                                </div>
                            )}

                            <div className="form-group">
                                <label>Proveedor (opcional)</label>
                                <input
                                    type="text"
                                    placeholder="Ej: Molino San José"
                                    value={formData.proveedor}
                                    onChange={(e) => setFormData({ ...formData, proveedor: e.target.value })}
                                />
                            </div>

                            <div className="info-box">
                                <strong>ℹ️ Al registrar esta compra:</strong>
                                <ul>
                                    <li>✅ Se sumará el stock al inventario</li>
                                    <li>✅ Se actualizará el costo unitario del ingrediente</li>
                                    <li>✅ Se registrará automáticamente como gasto</li>
                                    <li>✅ Se recalcularán los costos de todas las recetas que usen este ingrediente</li>
                                </ul>
                            </div>

                            <div className="modal-actions">
                                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>
                                    Cancelar
                                </button>
                                <button type="submit" className="btn-save">
                                    Registrar Compra
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PurchaseManager;
