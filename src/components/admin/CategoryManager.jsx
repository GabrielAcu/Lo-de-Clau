import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { calcularInversionInicial, getCapitalDisponible } from '../../utils/expansionCalculations';
import InvestmentCalculator from './InvestmentCalculator';
import { useToast } from '../../context/ToastContext';
import { X } from 'lucide-react';
import './CategoryManager.css';

const CategoryManager = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [capitalDisponible, setCapitalDisponible] = useState(0);
    const [selectedCategoryForCalc, setSelectedCategoryForCalc] = useState(null);
    const toast = useToast();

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
                (data || []).map(async (cat) => {
                    // Contar productos de la categoría
                    const { data: prods } = await supabase
                        .from('productos')
                        .select('id')
                        .eq('categoria_id', cat.id);

                    const prodIds = (prods || []).map(p => p.id);
                    const productCount = prodIds.length;

                    // Calcular inversión inicial si está inactiva
                    let inversionInicial = 0;
                    if (!cat.activa) {
                        const { inversionTotal } = await calcularInversionInicial(supabase, cat.id);
                        inversionInicial = inversionTotal;
                    }

                    // Calcular ventas del mes (si está activa y tiene productos)
                    let ventasMes = 0;
                    if (cat.activa && prodIds.length > 0) {
                        const inicioMes = new Date();
                        inicioMes.setDate(1);
                        inicioMes.setHours(0, 0, 0, 0);

                        const { data: ventas } = await supabase
                            .from('detalle_ventas')
                            .select('subtotal')
                            .in('producto_id', prodIds)
                            .gte('created_at', inicioMes.toISOString());

                        if (ventas) {
                            ventasMes = ventas.reduce((sum, v) => sum + Number(v.subtotal || 0), 0);
                        }
                    }

                    return {
                        ...cat,
                        productCount,
                        ventasMes,
                        inversionInicial
                    };
                })
            );

            // Obtener capital disponible
            const capital = await getCapitalDisponible(supabase);
            setCapitalDisponible(capital);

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

            if (currentState) {
                toast.warning('🔴 Categoría marcada como ¡MUY PRONTO! (sello rojo en todo lo que contiene)');
            } else {
                toast.success('✅ Categoría activada y disponible para pedidos');
            }
        } catch (err) {
            console.error('Error toggling category:', err);
            toast.error('❌ Error al cambiar estado de categoría');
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
                {capitalDisponible > 0 && (
                    <div className="capital-badge">
                        💰 Capital Disponible: <strong>${capitalDisponible.toFixed(0)}</strong>
                    </div>
                )}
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
                                        {category.activa ? '✅ DISPONIBLE' : '🔴 ¡MUY PRONTO!'}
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

                                {!category.activa && category.inversionInicial > 0 && (
                                    <>
                                        <div className="stat">
                                            <span className="stat-label">Inversión inicial:</span>
                                            <span className="stat-value investment">
                                                ${category.inversionInicial.toFixed(0)}
                                            </span>
                                        </div>
                                        {capitalDisponible > 0 && (
                                            <div className="stat">
                                                <span className="stat-label">Estado:</span>
                                                <span className={`stat-value ${category.inversionInicial <= capitalDisponible * 0.85
                                                    ? 'recommended'
                                                    : 'not-ready'
                                                    }`}>
                                                    {category.inversionInicial <= capitalDisponible * 0.85
                                                        ? '💡 Recomendada'
                                                        : `⏳ Faltan $${(category.inversionInicial - capitalDisponible).toFixed(0)}`
                                                    }
                                                </span>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="category-actions">
                            {!category.activa && (
                                <button
                                    className="btn-analyze"
                                    onClick={() => setSelectedCategoryForCalc(category)}
                                >
                                    📊 Ver Análisis
                                </button>
                            )}
                            <button
                                className={`btn-toggle ${category.activa ? 'deactivate' : 'activate'}`}
                                onClick={() => toggleCategory(category.id, category.activa)}
                            >
                                {category.activa ? '🔴 Poner sello "¡MUY PRONTO!"' : '✅ Activar (Disponible)'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {selectedCategoryForCalc && (
                <div className="modal-overlay">
                    <div className="modal-card calculator-modal">
                        <button
                            onClick={() => setSelectedCategoryForCalc(null)}
                            className="modal-close"
                        >
                            <X />
                        </button>
                        <InvestmentCalculator
                            categoriaId={selectedCategoryForCalc.id}
                            categoriaNombre={selectedCategoryForCalc.nombre}
                        />
                    </div>
                </div>
            )}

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
