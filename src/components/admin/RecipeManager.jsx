import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import './RecipeManager.css';

const RecipeManager = () => {
    const [products, setProducts] = useState([]);
    const [ingredients, setIngredients] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [recipe, setRecipe] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newIngredient, setNewIngredient] = useState({
        insumo_id: '',
        cantidad: ''
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);

            // Cargar productos
            const { data: productsData } = await supabase
                .from('productos')
                .select('*')
                .order('nombre');

            // Cargar insumos
            const { data: ingredientsData } = await supabase
                .from('insumos')
                .select('*')
                .order('nombre');

            setProducts(productsData || []);
            setIngredients(ingredientsData || []);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadRecipe = async (productId) => {
        try {
            const { data, error } = await supabase
                .from('recetas')
                .select(`
          id,
          cantidad,
          insumos (
            id,
            nombre,
            unidad,
            costo_unitario
          )
        `)
                .eq('producto_id', productId);

            if (error) throw error;
            setRecipe(data || []);
        } catch (error) {
            console.error('Error loading recipe:', error);
        }
    };

    const handleProductSelect = (product) => {
        setSelectedProduct(product);
        loadRecipe(product.id);
    };

    const handleAddIngredient = async () => {
        if (!newIngredient.insumo_id || !newIngredient.cantidad) {
            alert('Por favor completa todos los campos');
            return;
        }

        try {
            const { error } = await supabase
                .from('recetas')
                .insert({
                    producto_id: selectedProduct.id,
                    insumo_id: parseInt(newIngredient.insumo_id),
                    cantidad: parseFloat(newIngredient.cantidad)
                });

            if (error) throw error;

            // Recargar receta
            loadRecipe(selectedProduct.id);
            setShowAddModal(false);
            setNewIngredient({ insumo_id: '', cantidad: '' });
            alert('✅ Ingrediente agregado a la receta');
        } catch (error) {
            console.error('Error adding ingredient:', error);
            alert('❌ Error al agregar ingrediente: ' + error.message);
        }
    };

    const handleDeleteIngredient = async (recipeId) => {
        if (!confirm('¿Eliminar este ingrediente de la receta?')) return;

        try {
            const { error } = await supabase
                .from('recetas')
                .delete()
                .eq('id', recipeId);

            if (error) throw error;

            loadRecipe(selectedProduct.id);
            alert('✅ Ingrediente eliminado');
        } catch (error) {
            console.error('Error deleting ingredient:', error);
            alert('❌ Error al eliminar');
        }
    };

    const calculateTotalCost = () => {
        return recipe.reduce((sum, item) => {
            const cost = item.cantidad * (item.insumos?.costo_unitario || 0);
            return sum + cost;
        }, 0);
    };

    const calculateMargin = () => {
        const totalCost = calculateTotalCost();
        if (!selectedProduct?.precio || totalCost === 0) return 0;
        return ((selectedProduct.precio - totalCost) / selectedProduct.precio) * 100;
    };

    const suggestedPrice = () => {
        const totalCost = calculateTotalCost();
        // Calcular precio con margen del 60% y redondear a $50
        const priceWith60Margin = totalCost / 0.4;
        return Math.ceil(priceWith60Margin / 50) * 50;
    };

    const getMarginStatus = () => {
        const margin = calculateMargin();
        if (margin >= 60) return { class: 'excellent', emoji: '✅', text: 'Excelente' };
        if (margin >= 40) return { class: 'good', emoji: '⚠️', text: 'Aceptable' };
        return { class: 'low', emoji: '❌', text: 'Bajo' };
    };

    if (loading) {
        return <div className="recipe-manager loading">Cargando...</div>;
    }

    return (
        <div className="recipe-manager">
            <div className="manager-header">
                <h2>Gestor de Recetas</h2>
                <p className="subtitle">Define los ingredientes y cantidades de cada producto</p>
            </div>

            <div className="recipe-layout">
                {/* Lista de productos */}
                <div className="products-list">
                    <h3>Productos</h3>
                    <div className="product-items">
                        {products.map(product => (
                            <div
                                key={product.id}
                                className={`product-item ${selectedProduct?.id === product.id ? 'active' : ''}`}
                                onClick={() => handleProductSelect(product)}
                            >
                                <span className="product-name">{product.nombre}</span>
                                <span className="product-price">${product.precio}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Receta del producto seleccionado */}
                <div className="recipe-details">
                    {selectedProduct ? (
                        <>
                            <div className="recipe-header">
                                <h3>Receta: {selectedProduct.nombre}</h3>
                                {recipe.length > 0 && (
                                    <button
                                        className="btn-primary"
                                        onClick={() => setShowAddModal(true)}
                                    >
                                        <span>+ Agregar Ingrediente</span>
                                    </button>
                                )}
                            </div>

                            {recipe.length > 0 ? (
                                <>
                                    {/* Desktop Table View */}
                                    <div className="desktop-only-table">
                                        <table className="recipe-table">
                                            <thead>
                                                <tr>
                                                    <th>Ingrediente</th>
                                                    <th>Cantidad</th>
                                                    <th>Costo Unit.</th>
                                                    <th>Subtotal</th>
                                                    <th>Acciones</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {recipe.map(item => (
                                                    <tr key={item.id}>
                                                        <td>{item.insumos?.nombre}</td>
                                                        <td>{item.cantidad} {item.insumos?.unidad}</td>
                                                        <td>${item.insumos?.costo_unitario?.toFixed(2)}</td>
                                                        <td className="subtotal">
                                                            ${(item.cantidad * (item.insumos?.costo_unitario || 0)).toFixed(2)}
                                                        </td>
                                                        <td>
                                                            <button
                                                                className="btn-delete"
                                                                onClick={() => handleDeleteIngredient(item.id)}
                                                            >
                                                                🗑️
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                            <tfoot>
                                                <tr className="total-row">
                                                    <td colSpan="3"><strong>Costo Total de Producción:</strong></td>
                                                    <td className="total-cost" colSpan="2">
                                                        <strong>${calculateTotalCost().toFixed(2)}</strong>
                                                    </td>
                                                </tr>
                                            </tfoot>
                                        </table>
                                    </div>

                                    {/* Mobile Card View */}
                                    <div className="mobile-recipe-list">
                                        {recipe.map(item => (
                                            <div key={item.id} className="mobile-recipe-card">
                                                <div className="recipe-card-header">
                                                    <span className="ingredient-name">{item.insumos?.nombre}</span>
                                                    <button
                                                        className="btn-delete-small"
                                                        onClick={() => handleDeleteIngredient(item.id)}
                                                    >
                                                        🗑️
                                                    </button>
                                                </div>
                                                <div className="recipe-card-content">
                                                    <div className="recipe-info-row">
                                                        <span>Cantidad:</span>
                                                        <strong>{item.cantidad} {item.insumos?.unidad}</strong>
                                                    </div>
                                                    <div className="recipe-info-row">
                                                        <span>Costo Unit:</span>
                                                        <span>${item.insumos?.costo_unitario?.toFixed(2)}</span>
                                                    </div>
                                                    <div className="recipe-info-row highlight-subtotal">
                                                        <span>Subtotal:</span>
                                                        <strong>${(item.cantidad * (item.insumos?.costo_unitario || 0)).toFixed(2)}</strong>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        <div className="mobile-total-box">
                                            <span>Costo Total de Producción:</span>
                                            <strong>${calculateTotalCost().toFixed(2)}</strong>
                                        </div>
                                    </div>

                                    <div className="cost-summary">
                                        <div className="summary-item">
                                            <span>Costo de Producción:</span>
                                            <span className="value">${calculateTotalCost().toFixed(2)}</span>
                                        </div>
                                        <div className="summary-item">
                                            <span>Precio de Venta Actual:</span>
                                            <span className="value">${selectedProduct.precio}</span>
                                        </div>
                                        <div className="summary-item">
                                            <span>Precio Sugerido (60% margen):</span>
                                            <span className="value suggested">${suggestedPrice()}</span>
                                        </div>
                                        <div className="summary-item highlight">
                                            <span>Ganancia por Unidad:</span>
                                            <span className="value profit">
                                                ${(selectedProduct.precio - calculateTotalCost()).toFixed(2)}
                                            </span>
                                        </div>
                                        <div className={`summary-item highlight margin-${getMarginStatus().class}`}>
                                            <span>Margen de Ganancia:</span>
                                            <span className="value margin">
                                                {getMarginStatus().emoji} {calculateMargin().toFixed(1)}% ({getMarginStatus().text})
                                            </span>
                                        </div>
                                        {calculateMargin() < 60 && (
                                            <div className="margin-warning">
                                                ⚠️ El margen es menor al 60% recomendado. Considera ajustar el precio a ${suggestedPrice()}.
                                            </div>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <div className="empty-recipe">
                                    <p>📝 Este producto no tiene receta definida</p>
                                    <button
                                        className="btn-primary"
                                        onClick={() => setShowAddModal(true)}
                                    >
                                        Crear Receta
                                    </button>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="no-selection">
                            <p>👈 Selecciona un producto para ver su receta</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal para agregar ingrediente */}
            {showAddModal && (
                <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3>Agregar Ingrediente</h3>

                        <div className="form-group">
                            <label>Ingrediente:</label>
                            <select
                                value={newIngredient.insumo_id}
                                onChange={(e) => setNewIngredient({ ...newIngredient, insumo_id: e.target.value })}
                            >
                                <option value="">-- Selecciona un ingrediente --</option>
                                {ingredients.map(ing => (
                                    <option key={ing.id} value={ing.id}>
                                        {ing.nombre} ({ing.unidad}) - ${ing.costo_unitario}/{ing.unidad}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Cantidad:</label>
                            <input
                                type="number"
                                step="0.001"
                                placeholder="Ej: 0.25"
                                value={newIngredient.cantidad}
                                onChange={(e) => setNewIngredient({ ...newIngredient, cantidad: e.target.value })}
                            />
                        </div>

                        <div className="modal-actions">
                            <button className="btn-cancel" onClick={() => setShowAddModal(false)}>
                                Cancelar
                            </button>
                            <button className="btn-save" onClick={handleAddIngredient}>
                                Agregar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RecipeManager;
