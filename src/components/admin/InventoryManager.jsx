import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import UnitSelector from './UnitSelector';
import './InventoryManager.css';

const InventoryManager = () => {
    const [ingredients, setIngredients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [editStock, setEditStock] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [units, setUnits] = useState([]);
    const [newIngredient, setNewIngredient] = useState({
        nombre: '',
        unidad_id: null,
        unidad_preferida_id: null,
        stock_actual: '',
        stock_minimo: '',
        costo_unitario: '',
        proveedor: '',
        precio_compra: '' // Para calcular costo unitario automáticamente
    });

    useEffect(() => {
        loadIngredients();
        loadUnits();
    }, []);

    const loadIngredients = async () => {
        try {
            setLoading(true);

            const { data, error } = await supabase
                .from('insumos')
                .select(`
                    *,
                    unidad:unidad_id(id, nombre, abreviatura),
                    unidad_preferida:unidad_preferida_id(id, nombre, abreviatura)
                `)
                .order('nombre');

            if (error) throw error;
            setIngredients(data || []);
        } catch (error) {
            console.error('Error loading ingredients:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadUnits = async () => {
        try {
            const { data, error } = await supabase
                .from('unidades_medida')
                .select('*')
                .order('nombre');

            if (error) throw error;
            setUnits(data || []);
        } catch (error) {
            console.error('Error loading units:', error);
        }
    };

    const handleEditStock = (ingredient) => {
        setEditingId(ingredient.id);
        setEditStock(ingredient.stock_actual.toString());
    };

    const handleSaveStock = async (ingredientId) => {
        try {
            const newStock = parseFloat(editStock);

            if (isNaN(newStock) || newStock < 0) {
                alert('Por favor ingresa un valor válido');
                return;
            }

            const { error } = await supabase
                .from('insumos')
                .update({
                    stock_actual: newStock,
                    updated_at: new Date().toISOString()
                })
                .eq('id', ingredientId);

            if (error) throw error;

            alert('✅ Stock actualizado correctamente');
            setEditingId(null);
            setEditStock('');
            loadIngredients();
        } catch (error) {
            console.error('Error updating stock:', error);
            alert('❌ Error al actualizar el stock');
        }
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setEditStock('');
    };

    const handleAddIngredient = async (e) => {
        e.preventDefault();

        if (!newIngredient.nombre || !newIngredient.unidad_id) {
            alert('Por favor completa el nombre y la unidad del ingrediente');
            return;
        }

        try {
            // Calcular costo unitario si se proporcionó cantidad y precio
            let costoCalculado = parseFloat(newIngredient.costo_unitario) || 0;
            if (newIngredient.stock_actual && newIngredient.precio_compra) {
                costoCalculado = parseFloat(newIngredient.precio_compra) / parseFloat(newIngredient.stock_actual);
            }

            const { error } = await supabase
                .from('insumos')
                .insert({
                    nombre: newIngredient.nombre,
                    unidad_id: newIngredient.unidad_id,
                    unidad_preferida_id: newIngredient.unidad_preferida_id || newIngredient.unidad_id,
                    stock_actual: parseFloat(newIngredient.stock_actual) || 0,
                    stock_minimo: parseFloat(newIngredient.stock_minimo) || 0,
                    costo_unitario: costoCalculado,
                    proveedor: newIngredient.proveedor || null
                });

            if (error) throw error;

            alert('✅ Ingrediente agregado correctamente');
            setShowAddModal(false);
            setNewIngredient({
                nombre: '',
                unidad_id: null,
                unidad_preferida_id: null,
                stock_actual: '',
                stock_minimo: '',
                costo_unitario: '',
                proveedor: ''
            });
            loadIngredients();
        } catch (error) {
            console.error('Error adding ingredient:', error);
            alert('❌ Error al agregar ingrediente: ' + error.message);
        }
    };

    const getStockStatus = (ingredient) => {
        const { stock_actual, stock_minimo } = ingredient;

        if (stock_actual <= 0) return 'critical';
        if (stock_actual < stock_minimo * 0.5) return 'critical';
        if (stock_actual < stock_minimo) return 'low';
        return 'ok';
    };

    const getStockStatusText = (status) => {
        switch (status) {
            case 'critical': return '🔴 CRÍTICO';
            case 'low': return '🟡 BAJO';
            case 'ok': return '🟢 OK';
            default: return '';
        }
    };

    const getReorderQuantity = (ingredient) => {
        const needed = ingredient.stock_minimo - ingredient.stock_actual;
        return needed > 0 ? needed : 0;
    };

    if (loading) {
        return <div className="inventory-manager loading">Cargando inventario...</div>;
    }

    const criticalItems = ingredients.filter(i => getStockStatus(i) === 'critical');
    const lowItems = ingredients.filter(i => getStockStatus(i) === 'low');

    return (
        <div className="inventory-manager">
            <div className="manager-header">
                <div>
                    <h2>Gestión de Inventario</h2>
                    <p className="subtitle">Controla el stock de tus ingredientes y recibe alertas automáticas</p>
                </div>
                <button className="btn-new-ingredient" onClick={() => setShowAddModal(true)}>
                    + Nuevo Ingrediente
                </button>
            </div>

            {/* Alertas de stock */}
            {(criticalItems.length > 0 || lowItems.length > 0) && (
                <div className="alerts-section">
                    {criticalItems.length > 0 && (
                        <div className="alert alert-critical">
                            <div className="alert-header">
                                <span className="alert-icon">🔴</span>
                                <strong>Stock Crítico ({criticalItems.length} ingredientes)</strong>
                            </div>
                            <div className="alert-items">
                                {criticalItems.map(item => (
                                    <div key={item.id} className="alert-item">
                                        <span>{item.nombre}</span>
                                        <span className="stock-value">
                                            {item.stock_actual} {item.unidad?.abreviatura}
                                            <small> (mínimo: {item.stock_minimo})</small>
                                        </span>
                                        <span className="reorder-suggestion">
                                            Comprar: {getReorderQuantity(item).toFixed(2)} {item.unidad?.abreviatura}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {lowItems.length > 0 && (
                        <div className="alert alert-warning">
                            <div className="alert-header">
                                <span className="alert-icon">🟡</span>
                                <strong>Stock Bajo ({lowItems.length} ingredientes)</strong>
                            </div>
                            <div className="alert-items">
                                {lowItems.map(item => (
                                    <div key={item.id} className="alert-item">
                                        <span>{item.nombre}</span>
                                        <span className="stock-value">
                                            {item.stock_actual} {item.unidad?.abreviatura}
                                            <small> (mínimo: {item.stock_minimo})</small>
                                        </span>
                                        <span className="reorder-suggestion">
                                            Comprar: {getReorderQuantity(item).toFixed(2)} {item.unidad?.abreviatura}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Tabla de inventario */}
            <div className="inventory-table-container">
                <h3>Inventario Completo</h3>
                <table className="inventory-table desktop-only-table">
                    <thead>
                        <tr>
                            <th>Estado</th>
                            <th>Ingrediente</th>
                            <th>Stock Actual</th>
                            <th>Stock Mínimo</th>
                            <th>Costo Unitario</th>
                            <th>Valor Total</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {ingredients.map(ingredient => {
                            const status = getStockStatus(ingredient);
                            const isEditing = editingId === ingredient.id;
                            const totalValue = ingredient.stock_actual * (ingredient.costo_unitario || 0);

                            return (
                                <tr key={ingredient.id} className={`status-${status}`}>
                                    <td>
                                        <span className={`status-badge ${status}`}>
                                            {getStockStatusText(status)}
                                        </span>
                                    </td>
                                    <td>
                                        <strong>{ingredient.nombre}</strong>
                                        {ingredient.proveedor && (
                                            <div className="provider-info">{ingredient.proveedor}</div>
                                        )}
                                    </td>
                                    <td>
                                        {isEditing ? (
                                            <div className="edit-stock-input">
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    value={editStock}
                                                    onChange={(e) => setEditStock(e.target.value)}
                                                    autoFocus
                                                />
                                                <span className="unit">{ingredient.unidad?.abreviatura}</span>
                                            </div>
                                        ) : (
                                            <span className="stock-value">
                                                {ingredient.stock_actual} {ingredient.unidad_preferida?.abreviatura || ingredient.unidad?.abreviatura}
                                            </span>
                                        )}
                                    </td>
                                    <td>{ingredient.stock_minimo} {ingredient.unidad?.abreviatura}</td>
                                    <td>${ingredient.costo_unitario?.toFixed(2) || '0.00'}/{ingredient.unidad?.abreviatura}</td>
                                    <td className="total-value">${totalValue.toFixed(2)}</td>
                                    <td>
                                        {isEditing ? (
                                            <div className="edit-actions">
                                                <button
                                                    className="btn-save-small"
                                                    onClick={() => handleSaveStock(ingredient.id)}
                                                >
                                                    ✓
                                                </button>
                                                <button
                                                    className="btn-cancel-small"
                                                    onClick={handleCancelEdit}
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                className="btn-edit-small"
                                                onClick={() => handleEditStock(ingredient)}
                                            >
                                                ✏️ Ajustar
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                    <tfoot>
                        <tr className="total-row">
                            <td colSpan="5"><strong>Valor Total del Inventario:</strong></td>
                            <td className="total-value" colSpan="2">
                                <strong>
                                    ${ingredients.reduce((sum, ing) =>
                                        sum + (ing.stock_actual * (ing.costo_unitario || 0)), 0
                                    ).toFixed(2)}
                                </strong>
                            </td>
                        </tr>
                    </tfoot>
                </table>

                {/* Mobile Inventory Cards */}
                <div className="mobile-inventory-list">
                    {ingredients.map(ingredient => {
                        const status = getStockStatus(ingredient);
                        const isEditing = editingId === ingredient.id;

                        return (
                            <div key={ingredient.id} className={`mobile-inventory-card status-${status}`}>
                                <div className="mobile-card-header">
                                    <div className="mobile-card-title">
                                        <strong>{ingredient.nombre}</strong>
                                        <span className={`status-badge ${status}`} style={{ fontSize: '0.7rem' }}>
                                            {getStockStatusText(status)}
                                        </span>
                                    </div>
                                    {isEditing ? (
                                        <div className="edit-actions">
                                            <button className="btn-save-small" onClick={() => handleSaveStock(ingredient.id)}>✓</button>
                                            <button className="btn-cancel-small" onClick={handleCancelEdit}>✕</button>
                                        </div>
                                    ) : (
                                        <button className="btn-edit-small" onClick={() => handleEditStock(ingredient)}>✏️</button>
                                    )}
                                </div>

                                <div className="mobile-card-body">
                                    {isEditing ? (
                                        <div className="edit-stock-input mobile-edit">
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={editStock}
                                                onChange={(e) => setEditStock(e.target.value)}
                                                autoFocus
                                            />
                                            <span className="unit">{ingredient.unidad?.abreviatura}</span>
                                        </div>
                                    ) : (
                                        <div className="mobile-stock-info">
                                            <span className="stock-value large">
                                                {ingredient.stock_actual} <small>{ingredient.unidad_preferida?.abreviatura || ingredient.unidad?.abreviatura}</small>
                                            </span>
                                            <span className="stock-min">Min: {ingredient.stock_minimo}</span>
                                        </div>
                                    )}

                                    <div className="mobile-card-footer">
                                        <span>Costo: ${ingredient.costo_unitario?.toFixed(2)}</span>
                                        {ingredient.proveedor && <span>Pro: {ingredient.proveedor}</span>}
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            <div className="info-section">
                <div className="info-card">
                    <h4>💡 Consejos de Inventario</h4>
                    <ul>
                        <li>Ajusta el stock actual cuando hagas un conteo físico de inventario</li>
                        <li>El stock se actualiza automáticamente al registrar compras</li>
                        <li>El stock se descuenta automáticamente al registrar ventas</li>
                        <li>Mantén el stock mínimo actualizado para recibir alertas oportunas</li>
                    </ul>
                </div>
            </div>

            {/* Modal para agregar ingrediente */}
            {showAddModal && (
                <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Agregar Nuevo Ingrediente</h3>
                            <button className="btn-close" onClick={() => setShowAddModal(false)}>✕</button>
                        </div>

                        <form onSubmit={handleAddIngredient} className="ingredient-form">
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Nombre del Ingrediente *</label>
                                    <input
                                        type="text"
                                        placeholder="Ej: Harina para fainá"
                                        value={newIngredient.nombre}
                                        onChange={(e) => setNewIngredient({ ...newIngredient, nombre: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Unidad de Medida *</label>
                                    <select
                                        value={newIngredient.unidad_id || ''}
                                        onChange={(e) => setNewIngredient({ ...newIngredient, unidad_id: parseInt(e.target.value) })}
                                        required
                                    >
                                        <option value="">-- Selecciona una unidad --</option>
                                        {units.map(unit => (
                                            <option key={unit.id} value={unit.id}>
                                                {unit.nombre} ({unit.abreviatura})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Unidad Preferida (opcional)</label>
                                    <select
                                        value={newIngredient.unidad_preferida_id || ''}
                                        onChange={(e) => setNewIngredient({ ...newIngredient, unidad_preferida_id: e.target.value ? parseInt(e.target.value) : null })}
                                        disabled={!newIngredient.unidad_id}
                                    >
                                        <option value="">Misma que la unidad base</option>
                                        {units
                                            .filter(u => {
                                                const baseUnit = units.find(unit => unit.id === newIngredient.unidad_id);
                                                return baseUnit && u.categoria_id === baseUnit.categoria_id && u.id !== newIngredient.unidad_id;
                                            })
                                            .map(unit => (
                                                <option key={unit.id} value={unit.id}>
                                                    {unit.nombre} ({unit.abreviatura})
                                                </option>
                                            ))
                                        }
                                    </select>
                                    <small className="hint">Para mostrar en otra unidad (ej: litros → cc)</small>
                                </div>
                            </div>

                            <div className="form-section" style={{ marginTop: '20px', paddingTop: '20px', borderTop: '2px solid rgba(255,255,255,0.1)' }}>
                                <h4 style={{ margin: '0 0 15px 0', color: '#fff', fontSize: '15px' }}>📦 Primera Compra (opcional pero recomendado)</h4>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Cantidad Comprada</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            placeholder="Ej: 25"
                                            value={newIngredient.stock_actual}
                                            onChange={(e) => setNewIngredient({ ...newIngredient, stock_actual: e.target.value })}
                                        />
                                        <small className="hint">¿Cuánto compraste? (ej: 25 kg, 30 unidades)</small>
                                    </div>

                                    <div className="form-group">
                                        <label>Precio Total Pagado</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            placeholder="Ej: 10000"
                                            value={newIngredient.precio_compra}
                                            onChange={(e) => setNewIngredient({ ...newIngredient, precio_compra: e.target.value })}
                                        />
                                        <small className="hint">¿Cuánto pagaste en total?</small>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Proveedor</label>
                                    <input
                                        type="text"
                                        placeholder="Ej: Molino San José"
                                        value={newIngredient.proveedor}
                                        onChange={(e) => setNewIngredient({ ...newIngredient, proveedor: e.target.value })}
                                    />
                                </div>
                            </div>

                            {newIngredient.stock_actual && newIngredient.precio_compra && (
                                <div className="info-card" style={{ background: 'rgba(76, 175, 80, 0.1)', border: '1px solid rgba(76, 175, 80, 0.3)', borderRadius: '8px', padding: '15px', marginTop: '15px' }}>
                                    <h4 style={{ margin: '0 0 10px 0', color: '#4CAF50', fontSize: '14px' }}>✅ Cálculo Automático</h4>
                                    <p style={{ margin: '0', color: '#ccc', fontSize: '13px', lineHeight: '1.5' }}>
                                        <strong>Stock inicial:</strong> {newIngredient.stock_actual} {units.find(u => u.id === parseInt(newIngredient.unidad_id))?.abreviatura || ''}<br />
                                        <strong>Costo unitario:</strong> ${newIngredient.precio_compra && newIngredient.stock_actual ? (parseFloat(newIngredient.precio_compra) / parseFloat(newIngredient.stock_actual)).toFixed(2) : '0'} por {units.find(u => u.id === parseInt(newIngredient.unidad_id))?.abreviatura || 'unidad'}
                                    </p>
                                </div>
                            )}

                            <div className="info-card" style={{ background: 'rgba(33, 150, 243, 0.1)', border: '1px solid rgba(33, 150, 243, 0.3)', borderRadius: '8px', padding: '15px', marginTop: '15px' }}>
                                <h4 style={{ margin: '0 0 10px 0', color: '#2196F3', fontSize: '14px' }}>ℹ️ Información</h4>
                                <p style={{ margin: '0', color: '#ccc', fontSize: '13px', lineHeight: '1.5' }}>
                                    Si completas la primera compra, el sistema calculará automáticamente el costo unitario y establecerá tu stock inicial.<br />
                                    <strong>Ejemplo:</strong> Compraste 25kg por $10,000 → Costo: $400/kg, Stock: 25kg
                                </p>
                            </div>

                            <div className="modal-actions">
                                <button type="button" className="btn-cancel" onClick={() => setShowAddModal(false)}>
                                    Cancelar
                                </button>
                                <button type="submit" className="btn-save">
                                    Agregar Ingrediente
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InventoryManager;
