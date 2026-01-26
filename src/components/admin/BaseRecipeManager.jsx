import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import './BaseRecipeManager.css';

const BaseRecipeManager = () => {
    const [baseRecipes, setBaseRecipes] = useState([]);
    const [ingredients, setIngredients] = useState([]);
    const [categories, setCategories] = useState([]);
    const [units, setUnits] = useState([]);
    const [selectedRecipe, setSelectedRecipe] = useState(null);
    const [recipeIngredients, setRecipeIngredients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showIngredientModal, setShowIngredientModal] = useState(false);

    const [newRecipe, setNewRecipe] = useState({
        nombre: '',
        descripcion: '',
        rendimiento: 1,
        categoria_id: ''
    });

    const [newIngredient, setNewIngredient] = useState({
        insumo_id: '',
        cantidad: '',
        unidad_id: ''
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);

            // Cargar recetas base
            const { data: recipesData } = await supabase
                .from('recetas_base')
                .select(`
                    *,
                    categorias(nombre)
                `)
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

            // Cargar categorías
            const { data: categoriesData } = await supabase
                .from('categorias')
                .select('*')
                .order('nombre');

            // Cargar todas las unidades
            const { data: unitsData } = await supabase
                .from('unidades_medida')
                .select('*')
                .order('nombre');

            setBaseRecipes(recipesData || []);
            setIngredients(ingredientsData || []);
            setCategories(categoriesData || []);
            setUnits(unitsData || []);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadRecipeIngredients = async (recipeId) => {
        try {
            const { data, error } = await supabase
                .from('recetas_base_ingredientes')
                .select(`
                    id,
                    cantidad,
                    insumos (
                        id,
                        nombre,
                        costo_unitario,
                        unidad:unidad_id(id, nombre, abreviatura),
                        unidad_preferida:unidad_preferida_id(id, nombre, abreviatura)
                    ),
                    unidad:unidad_id(id, nombre, abreviatura)
                `)
                .eq('receta_base_id', recipeId);

            if (error) throw error;
            setRecipeIngredients(data || []);
        } catch (error) {
            console.error('Error loading recipe ingredients:', error);
        }
    };

    const handleSelectRecipe = (recipe) => {
        setSelectedRecipe(recipe);
        loadRecipeIngredients(recipe.id);
    };

    const handleAddRecipe = async (e) => {
        e.preventDefault();

        if (!newRecipe.nombre) {
            alert('Por favor ingresa un nombre para la receta base');
            return;
        }

        try {
            const { error } = await supabase
                .from('recetas_base')
                .insert({
                    nombre: newRecipe.nombre,
                    descripcion: newRecipe.descripcion || null,
                    rendimiento: parseInt(newRecipe.rendimiento) || 1,
                    categoria_id: newRecipe.categoria_id ? parseInt(newRecipe.categoria_id) : null
                });

            if (error) throw error;

            alert('✅ Receta base creada correctamente');
            setShowAddModal(false);
            setNewRecipe({ nombre: '', descripcion: '', rendimiento: 1, categoria_id: '' });
            loadData();
        } catch (error) {
            console.error('Error adding recipe:', error);
            alert('❌ Error al crear receta base: ' + error.message);
        }
    };

    const handleAddIngredient = async () => {
        if (!newIngredient.insumo_id || !newIngredient.cantidad || !newIngredient.unidad_id) {
            alert('Por favor completa todos los campos');
            return;
        }

        try {
            const { error } = await supabase
                .from('recetas_base_ingredientes')
                .insert({
                    receta_base_id: selectedRecipe.id,
                    insumo_id: parseInt(newIngredient.insumo_id),
                    cantidad: parseFloat(newIngredient.cantidad),
                    unidad_id: parseInt(newIngredient.unidad_id)
                });

            if (error) throw error;

            alert('✅ Ingrediente agregado a la receta base');
            setShowIngredientModal(false);
            setNewIngredient({ insumo_id: '', cantidad: '', unidad_id: '' });
            loadRecipeIngredients(selectedRecipe.id);
        } catch (error) {
            console.error('Error adding ingredient:', error);
            alert('❌ Error al agregar ingrediente: ' + error.message);
        }
    };

    const handleDeleteIngredient = async (ingredientId) => {
        if (!confirm('¿Eliminar este ingrediente de la receta base?')) return;

        try {
            const { error } = await supabase
                .from('recetas_base_ingredientes')
                .delete()
                .eq('id', ingredientId);

            if (error) throw error;

            alert('✅ Ingrediente eliminado');
            loadRecipeIngredients(selectedRecipe.id);
        } catch (error) {
            console.error('Error deleting ingredient:', error);
            alert('❌ Error al eliminar');
        }
    };

    const calculateTotalCost = async () => {
        let total = 0;

        for (const item of recipeIngredients) {
            if (!item.insumos || !item.unidad) continue;

            // Si la unidad de la receta es diferente a la unidad del insumo, convertir
            if (item.unidad.id !== item.insumos.unidad?.id) {
                try {
                    // Usar la función SQL para convertir
                    const { data, error } = await supabase.rpc('convertir_unidad', {
                        p_cantidad: item.cantidad,
                        p_unidad_origen_id: item.unidad.id,
                        p_unidad_destino_id: item.insumos.unidad.id
                    });

                    if (!error && data !== null) {
                        total += data * (item.insumos.costo_unitario || 0);
                    } else {
                        // Si falla la conversión, usar cantidad original (fallback)
                        console.warn(`No se pudo convertir ${item.cantidad} ${item.unidad.abreviatura} a ${item.insumos.unidad.abreviatura}`);
                        total += item.cantidad * (item.insumos.costo_unitario || 0);
                    }
                } catch (error) {
                    console.error('Error en conversión:', error);
                    total += item.cantidad * (item.insumos.costo_unitario || 0);
                }
            } else {
                // Misma unidad, no necesita conversión
                total += item.cantidad * (item.insumos.costo_unitario || 0);
            }
        }

        return total;
    };

    // Estado para el costo total calculado
    const [totalCost, setTotalCost] = useState(0);

    // Calcular costo cuando cambien los ingredientes
    useEffect(() => {
        if (recipeIngredients.length > 0) {
            calculateTotalCost().then(cost => setTotalCost(cost));
        } else {
            setTotalCost(0);
        }
    }, [recipeIngredients]);

    if (loading) {
        return <div className="base-recipe-manager loading">Cargando...</div>;
    }

    return (
        <div className="base-recipe-manager">
            <div className="manager-header">
                <div>
                    <h2>Recetas Base Reutilizables</h2>
                    <p className="subtitle">Define recetas compartidas como la masa de pizza</p>
                </div>
                <button className="btn-new-recipe" onClick={() => setShowAddModal(true)}>
                    + Nueva Receta Base
                </button>
            </div>

            <div className="base-recipe-layout">
                {/* Lista de recetas base */}
                <div className="recipes-list">
                    <h3>Recetas Base</h3>
                    <div className="recipe-items">
                        {baseRecipes.length === 0 ? (
                            <div className="empty-state">
                                <p>No hay recetas base creadas</p>
                                <button className="btn-primary" onClick={() => setShowAddModal(true)}>
                                    Crear Primera Receta
                                </button>
                            </div>
                        ) : (
                            baseRecipes.map(recipe => (
                                <div
                                    key={recipe.id}
                                    className={`recipe-item ${selectedRecipe?.id === recipe.id ? 'active' : ''}`}
                                    onClick={() => handleSelectRecipe(recipe)}
                                >
                                    <div className="recipe-item-header">
                                        <span className="recipe-name">{recipe.nombre}</span>
                                        <span className="recipe-badge">BASE</span>
                                    </div>
                                    {recipe.descripcion && (
                                        <p className="recipe-description">{recipe.descripcion}</p>
                                    )}
                                    <div className="recipe-meta">
                                        <span>Rinde: {recipe.rendimiento} unidad(es)</span>
                                        {recipe.categorias && (
                                            <span className="category-tag">{recipe.categorias.nombre}</span>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Detalles de receta seleccionada */}
                <div className="recipe-details">
                    {selectedRecipe ? (
                        <>
                            <div className="recipe-header">
                                <h3>{selectedRecipe.nombre}</h3>
                                {recipeIngredients.length > 0 && (
                                    <button
                                        className="btn-primary"
                                        onClick={() => setShowIngredientModal(true)}
                                    >
                                        + Agregar Ingrediente
                                    </button>
                                )}
                            </div>

                            {recipeIngredients.length > 0 ? (
                                <>
                                    <table className="ingredients-table">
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
                                            {recipeIngredients.map(item => (
                                                <tr key={item.id}>
                                                    <td>{item.insumos?.nombre}</td>
                                                    <td>{item.cantidad} {item.unidad?.abreviatura}</td>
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
                                                <td colSpan="3"><strong>Costo Total:</strong></td>
                                                <td className="total-cost" colSpan="2">
                                                    <strong>${totalCost.toFixed(2)}</strong>
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>

                                    <div className="cost-info">
                                        <div className="info-item">
                                            <span>Costo por unidad:</span>
                                            <span className="value">
                                                ${(totalCost / selectedRecipe.rendimiento).toFixed(2)}
                                            </span>
                                        </div>
                                        <div className="info-item">
                                            <span>Rendimiento:</span>
                                            <span className="value">{selectedRecipe.rendimiento} unidad(es)</span>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="empty-recipe">
                                    <p>📝 Esta receta base no tiene ingredientes</p>
                                    <button
                                        className="btn-primary"
                                        onClick={() => setShowIngredientModal(true)}
                                    >
                                        Agregar Primer Ingrediente
                                    </button>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="no-selection">
                            <p>👈 Selecciona una receta base para ver sus ingredientes</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal para crear receta base */}
            {showAddModal && (
                <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3>Nueva Receta Base</h3>
                        <form onSubmit={handleAddRecipe}>
                            <div className="form-group">
                                <label>Nombre *</label>
                                <input
                                    type="text"
                                    placeholder="Ej: Masa de Pizza"
                                    value={newRecipe.nombre}
                                    onChange={(e) => setNewRecipe({ ...newRecipe, nombre: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Descripción</label>
                                <textarea
                                    placeholder="Descripción opcional"
                                    value={newRecipe.descripcion}
                                    onChange={(e) => setNewRecipe({ ...newRecipe, descripcion: e.target.value })}
                                    rows="3"
                                />
                            </div>

                            <div className="form-group">
                                <label>Rendimiento *</label>
                                <input
                                    type="number"
                                    min="1"
                                    placeholder="1"
                                    value={newRecipe.rendimiento}
                                    onChange={(e) => setNewRecipe({ ...newRecipe, rendimiento: e.target.value })}
                                    required
                                />
                                <small className="hint">Cuántas unidades produce esta receta</small>
                            </div>

                            <div className="form-group">
                                <label>Categoría (opcional)</label>
                                <select
                                    value={newRecipe.categoria_id}
                                    onChange={(e) => setNewRecipe({ ...newRecipe, categoria_id: e.target.value })}
                                >
                                    <option value="">-- Sin categoría --</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="modal-actions">
                                <button type="button" className="btn-cancel" onClick={() => setShowAddModal(false)}>
                                    Cancelar
                                </button>
                                <button type="submit" className="btn-save">
                                    Crear Receta Base
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal para agregar ingrediente */}
            {showIngredientModal && (
                <div className="modal-overlay" onClick={() => setShowIngredientModal(false)}>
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
                                        {ing.nombre} ({ing.unidad?.abreviatura}) - ${ing.costo_unitario}/{ing.unidad?.abreviatura}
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

                        <div className="form-group">
                            <label>Unidad de Medida: *</label>
                            <select
                                value={newIngredient.unidad_id}
                                onChange={(e) => setNewIngredient({ ...newIngredient, unidad_id: e.target.value })}
                                required
                            >
                                <option value="">-- Selecciona la unidad --</option>
                                {units.map(unit => (
                                    <option key={unit.id} value={unit.id}>
                                        {unit.nombre} ({unit.abreviatura})
                                    </option>
                                ))}
                            </select>
                            <small className="hint">Elige la unidad exacta de tu receta (ej: si dice "250 gramos", selecciona gramos)</small>
                        </div>

                        <div className="modal-actions">
                            <button className="btn-cancel" onClick={() => setShowIngredientModal(false)}>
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

export default BaseRecipeManager;
