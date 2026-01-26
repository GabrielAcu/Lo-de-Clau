import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import './RecipeManager.css';

const RecipeManager = () => {
    const [products, setProducts] = useState([]);
    const [ingredients, setIngredients] = useState([]);
    const [baseRecipes, setBaseRecipes] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [selectedBaseRecipe, setSelectedBaseRecipe] = useState(null);
    const [recipe, setRecipe] = useState([]);
    const [baseRecipeCost, setBaseRecipeCost] = useState(0);
    const [additionalCost, setAdditionalCost] = useState(0);
    const [totalCost, setTotalCost] = useState(0);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newIngredient, setNewIngredient] = useState({
        insumo_id: '',
        cantidad: ''
    });

    useEffect(() => {
        loadData();
    }, []);

    // Recalcular costos cuando cambia la receta o receta base
    useEffect(() => {
        if (selectedProduct) {
            calculateTotalCost();
        }
    }, [recipe, selectedBaseRecipe, baseRecipes]);

    const loadData = async () => {
        try {
            setLoading(true);

            // Cargar productos
            const { data: productsData } = await supabase
                .from('productos')
                .select('*')
                .order('nombre');

            // Cargar insumos con unidades
            const { data: ingredientsData } = await supabase
                .from('insumos')
                .select(`
                    *,
                    unidad:unidad_id(id, nombre, abreviatura),
                    unidad_preferida:unidad_preferida_id(id, nombre, abreviatura)
                `)
                .order('nombre');

            // Cargar recetas base
            const { data: baseRecipesData } = await supabase
                .from('recetas_base')
                .select('*')
                .order('nombre');

            setProducts(productsData || []);
            setIngredients(ingredientsData || []);
            setBaseRecipes(baseRecipesData || []);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadRecipe = async (productId) => {
        try {
            // 1. Cargar receta base desde productos
            const { data: productData } = await supabase
                .from('productos')
                .select('receta_base_id')
                .eq('id', productId)
                .single();

            if (productData?.receta_base_id) {
                setSelectedBaseRecipe(productData.receta_base_id);
            } else {
                setSelectedBaseRecipe(null);
            }

            // 2. Cargar ingredientes adicionales de la receta del producto
            const { data, error } = await supabase
                .from('recetas')
                .select(`
          id,
          cantidad,
          insumos (
            id,
            nombre,
            costo_unitario,
            unidad:unidad_id(id, nombre, abreviatura),
            unidad_preferida:unidad_preferida_id(id, nombre, abreviatura)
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
                    cantidad: parseFloat(newIngredient.cantidad),
                    receta_base_id: selectedBaseRecipe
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

    const calculateTotalCost = async () => {
        try {
            let baseCost = 0;

            // 1. Calcular costo de receta base si existe
            if (selectedBaseRecipe) {
                const baseRecipe = baseRecipes.find(r => r.id === selectedBaseRecipe);

                // Obtener ingredientes de la receta base
                const { data: baseIngredients } = await supabase
                    .from('recetas_base_ingredientes')
                    .select(`
                        cantidad,
                        unidad_id,
                        insumos (
                            costo_unitario,
                            unidad_id
                        )
                    `)
                    .eq('receta_base_id', selectedBaseRecipe);

                // Calcular costo total de la receta base
                let baseTotal = 0;
                for (const item of baseIngredients || []) {
                    // Convertir unidades si son diferentes
                    let cantidadConvertida = item.cantidad;

                    if (item.unidad_id !== item.insumos?.unidad_id) {
                        // Usar función de conversión de Supabase
                        const { data: conversionData } = await supabase.rpc('convertir_unidad', {
                            p_cantidad: item.cantidad,
                            p_unidad_origen: item.unidad_id,
                            p_unidad_destino: item.insumos?.unidad_id
                        });

                        cantidadConvertida = conversionData || item.cantidad;
                    }

                    const cost = cantidadConvertida * (item.insumos?.costo_unitario || 0);
                    baseTotal += cost;
                }


                // Dividir por rendimiento para obtener costo por unidad
                if (baseRecipe?.rendimiento) {
                    baseCost = baseTotal / baseRecipe.rendimiento;
                }
            }

            // 2. Calcular costo de ingredientes adicionales
            const additionalsCost = recipe.reduce((sum, item) => {
                const cost = item.cantidad * (item.insumos?.costo_unitario || 0);
                return sum + cost;
            }, 0);

            // 3. Actualizar estados
            setBaseRecipeCost(baseCost);
            setAdditionalCost(additionalsCost);
            setTotalCost(baseCost + additionalsCost);

            return baseCost + additionalsCost;
        } catch (error) {
            console.error('Error calculating cost:', error);
            return 0;
        }
    };

    const calculateMargin = () => {
        if (!selectedProduct?.precio || totalCost === 0) return 0;
        return ((selectedProduct.precio - totalCost) / selectedProduct.precio) * 100;
    };

    const suggestedPrice = () => {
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

                            {/* Selector de Receta Base */}
                            <div className="base-recipe-selector" style={{ marginBottom: '20px', padding: '15px', background: 'rgba(102, 126, 234, 0.1)', borderRadius: '8px', border: '1px solid rgba(102, 126, 234, 0.3)' }}>
                                <label style={{ display: 'block', marginBottom: '8px', color: '#fff', fontWeight: '600' }}>
                                    🍕 Receta Base (opcional)
                                </label>
                                <select
                                    value={selectedBaseRecipe || ''}
                                    onChange={(e) => setSelectedBaseRecipe(e.target.value ? parseInt(e.target.value) : null)}
                                    style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#fff', fontSize: '14px' }}
                                >
                                    <option value="">-- Sin receta base --</option>
                                    {baseRecipes.map(recipe => (
                                        <option key={recipe.id} value={recipe.id}>
                                            {recipe.nombre} (Rinde: {recipe.rendimiento} unidad{recipe.rendimiento > 1 ? 'es' : ''})
                                        </option>
                                    ))}
                                </select>
                                <small style={{ display: 'block', marginTop: '8px', color: '#ccc', fontSize: '12px' }}>
                                    💡 Selecciona una receta base compartida (ej: "Masa de Pizza" para todas las pizzas)
                                </small>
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
                                                        <td>
                                                            {item.cantidad} {item.insumos?.unidad?.abreviatura}
                                                            {item.insumos?.unidad_preferida && item.insumos.unidad_preferida.id !== item.insumos.unidad?.id && (
                                                                <span className="unit-conversion">
                                                                    {/* Aquí se mostraría la conversión */}
                                                                </span>
                                                            )}
                                                        </td>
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
                                                {selectedBaseRecipe && baseRecipeCost > 0 && (
                                                    <>
                                                        <tr style={{ background: 'rgba(102, 126, 234, 0.1)' }}>
                                                            <td colSpan="3" style={{ textAlign: 'right', color: '#ccc' }}>
                                                                🍕 Costo Receta Base ({baseRecipes.find(r => r.id === selectedBaseRecipe)?.nombre}):
                                                            </td>
                                                            <td className="subtotal">${baseRecipeCost.toFixed(2)}</td>
                                                            <td></td>
                                                        </tr>
                                                        <tr style={{ background: 'rgba(102, 126, 234, 0.1)' }}>
                                                            <td colSpan="3" style={{ textAlign: 'right', color: '#ccc' }}>
                                                                ➕ Ingredientes Adicionales:
                                                            </td>
                                                            <td className="subtotal">${additionalCost.toFixed(2)}</td>
                                                            <td></td>
                                                        </tr>
                                                    </>
                                                )}
                                                <tr className="total-row">
                                                    <td colSpan="3"><strong>Costo Total de Producción:</strong></td>
                                                    <td className="total-cost" colSpan="2">
                                                        <strong>${totalCost.toFixed(2)}</strong>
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
                                                        <strong>{item.cantidad} {item.insumos?.unidad?.abreviatura}</strong>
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
                                            <strong>${totalCost.toFixed(2)}</strong>
                                        </div>
                                    </div>

                                    <div className="cost-summary">
                                        <div className="summary-item">
                                            <span>Costo de Producción:</span>
                                            <span className="value">${totalCost.toFixed(2)}</span>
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
                                                ${(selectedProduct.precio - totalCost).toFixed(2)}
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
                                        {ing.nombre} ({ing.unidad?.abreviatura || 'sin unidad'}) - ${ing.costo_unitario}/{ing.unidad?.abreviatura || 'u'}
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
