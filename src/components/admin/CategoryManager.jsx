import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import './CategoryManager.css';

const CategoryManager = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadCategories();
    }, []);

    const loadCategories = async () => {
        try {
            setLoading(true);

            const { data, error } = await supabase
                .from('categorias')
                .select('*')
                .order('orden', { ascending: true });

            if (error) throw error;

            // Cargar estadísticas de cada categoría
            const categoriesWithStats = await Promise.all(
                data.map(async (cat) => {
                    // Contar productos
                    const { count: productCount } = await supabase
                        .from('productos')
                        .select('*', { count: 'exact', head: true })
                        .eq('categoria_id', cat.id);

                    // Calcular ventas del mes (si está activa)
                    let ventasMes = 0;
                    if (cat.activa) {
                        const inicioMes = new Date();
                        inicioMes.setDate(1);
                        inicioMes.setHours(0, 0, 0, 0);

                        const { data: ventas } = await supabase
                            .from('detalle_ventas')
                            .select(`
                subtotal,
                productos!inner (categoria_id)
              `)
                            .eq('productos.categoria_id', cat.id)
                            .gte('created_at', inicioMes.toISOString());

                        if (ventas) {
                            ventasMes = ventas.reduce((sum, v) => sum + parseFloat(v.subtotal), 0);
                        }
                    }

                    return {
                        ...cat,
                        productCount: productCount || 0,
                        ventasMes
                    };
                })
            );

            setCategories(categoriesWithStats);
        } catch (err) {
            console.error('Error loading categories:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const toggleCategory = async (categoryId, currentState) => {
        try {
            const { error } = await supabase
                .from('categorias')
                .update({ activa: !currentState })
                .eq('id', categoryId);

            if (error) throw error;

            // Recargar categorías
            loadCategories();

            alert(currentState ? '⏸️ Categoría desactivada' : '✅ Categoría activada');
        } catch (err) {
            console.error('Error toggling category:', err);
            alert('❌ Error al cambiar estado de categoría');
        }
    };

    const getCategoryIcon = (iconName) => {
        const icons = {
            '🍕': '🍕',
            '🥟': '🥟',
            '🥤': '🥤',
            '🍰': '🍰'
        };
        return icons[iconName] || '📦';
    };

    if (loading) {
        return <div className="category-manager loading">Cargando categorías...</div>;
    }

    if (error) {
        return <div className="category-manager error">Error: {error}</div>;
    }

    return (
        <div className="category-manager">
            <div className="manager-header">
                <h2>Gestión de Categorías</h2>
                <p className="subtitle">Activa o desactiva categorías según el crecimiento de tu negocio</p>
            </div>

            <div className="categories-grid">
                {categories.map((category) => (
                    <div
                        key={category.id}
                        className={`category-card ${category.activa ? 'active' : 'inactive'}`}
                    >
                        <div className="category-icon">
                            {getCategoryIcon(category.icono)}
                        </div>

                        <div className="category-info">
                            <h3>{category.nombre}</h3>
                            <p className="description">{category.descripcion}</p>

                            <div className="category-stats">
                                <div className="stat">
                                    <span className="stat-label">Estado:</span>
                                    <span className={`stat-value ${category.activa ? 'active' : 'paused'}`}>
                                        {category.activa ? '✅ ACTIVA' : '⏸️ PAUSADA'}
                                    </span>
                                </div>

                                <div className="stat">
                                    <span className="stat-label">Productos:</span>
                                    <span className="stat-value">
                                        {category.productCount} {category.activa ? '' : '(listos para activar)'}
                                    </span>
                                </div>

                                {category.activa && (
                                    <div className="stat">
                                        <span className="stat-label">Ventas del mes:</span>
                                        <span className="stat-value sales">
                                            ${category.ventasMes.toFixed(2)}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="category-actions">
                            <button
                                className={`btn-toggle ${category.activa ? 'deactivate' : 'activate'}`}
                                onClick={() => toggleCategory(category.id, category.activa)}
                            >
                                {category.activa ? 'Desactivar' : 'Activar Categoría'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <div className="manager-info">
                <div className="info-card">
                    <h4>💡 Sugerencia</h4>
                    <p>
                        Comienza solo con Pizzas. Cuando tus ventas sean estables y tengas capital disponible,
                        activa Empanadas para expandir tu negocio.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default CategoryManager;
