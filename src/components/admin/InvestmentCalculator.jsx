import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { calcularInversionInicial, proyectarVentas } from '../../utils/expansionCalculations';
import './InvestmentCalculator.css';

const InvestmentCalculator = ({ categoriaId, categoriaNombre }) => {
    const [loading, setLoading] = useState(true);
    const [inversion, setInversion] = useState(null);
    const [proyeccion, setProyeccion] = useState(null);

    useEffect(() => {
        if (categoriaId) {
            loadCalculations();
        }
    }, [categoriaId]);

    const loadCalculations = async () => {
        try {
            setLoading(true);

            // Obtener inversión inicial con desglose
            const inversionData = await calcularInversionInicial(supabase, categoriaId);
            setInversion(inversionData);

            // Obtener proyección de ventas
            const proyeccionData = await proyectarVentas(supabase, categoriaId);
            setProyeccion(proyeccionData);
        } catch (error) {
            console.error('Error al cargar cálculos:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="investment-calculator loading">
                <p>Calculando inversión y proyecciones...</p>
            </div>
        );
    }

    if (!inversion || !proyeccion) {
        return (
            <div className="investment-calculator error">
                <p>⚠️ No se pudo calcular la inversión para esta categoría</p>
            </div>
        );
    }

    return (
        <div className="investment-calculator">
            <div className="calculator-header">
                <h2>Calculadora de Inversión</h2>
                <h3>{categoriaNombre}</h3>
            </div>

            {/* Sección 1: Inversión Inicial */}
            <div className="section investment-section">
                <h4>💰 Inversión Inicial en Insumos</h4>

                {inversion.detalleInversion && inversion.detalleInversion.length > 0 ? (
                    <>
                        <div className="insumos-table">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Insumo</th>
                                        <th>Cantidad</th>
                                        <th>Costo Unit.</th>
                                        <th>Subtotal</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {inversion.detalleInversion.map((item, idx) => (
                                        <tr key={idx}>
                                            <td>{item.nombre}</td>
                                            <td>{item.cantidad} {item.unidad}</td>
                                            <td>${item.costo_unitario.toFixed(2)}</td>
                                            <td className="subtotal">${item.costo_total.toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot>
                                    <tr>
                                        <td colSpan="3"><strong>TOTAL INVERSIÓN</strong></td>
                                        <td className="total">${inversion.inversionTotal.toFixed(0)}</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </>
                ) : (
                    <p className="no-data">No hay insumos definidos para esta categoría</p>
                )}
            </div>

            {/* Sección 2: Proyección de Ventas */}
            <div className="section projection-section">
                <h4>📈 Proyección de Ventas (Mensual)</h4>

                <div className="projection-stats">
                    <div className="stat-box">
                        <span className="stat-label">Unidades Estimadas</span>
                        <span className="stat-value">{proyeccion.unidadesEstimadas}</span>
                    </div>

                    <div className="stat-box">
                        <span className="stat-label">Precio Promedio</span>
                        <span className="stat-value">${proyeccion.precioPromedio.toFixed(0)}</span>
                    </div>

                    <div className="stat-box highlight">
                        <span className="stat-label">Ingresos Potenciales</span>
                        <span className="stat-value">${proyeccion.ingresosEstimados.toFixed(0)}</span>
                    </div>

                    <div className="stat-box highlight-green">
                        <span className="stat-label">Ganancia Estimada (60%)</span>
                        <span className="stat-value">${proyeccion.gananciaEstimada.toFixed(0)}</span>
                    </div>
                </div>
            </div>

            {/* Sección 3: ROI y Punto de Equilibrio */}
            <div className="section roi-section">
                <h4>🎯 Análisis de Rentabilidad</h4>

                <div className="roi-grid">
                    <div className="roi-card">
                        <div className="roi-icon">📊</div>
                        <div className="roi-data">
                            <span className="roi-label">ROI Mensual</span>
                            <span className="roi-value">{proyeccion.roi.toFixed(0)}%</span>
                        </div>
                    </div>

                    <div className="roi-card">
                        <div className="roi-icon">⚖️</div>
                        <div className="roi-data">
                            <span className="roi-label">Punto de Equilibrio</span>
                            <span className="roi-value">{proyeccion.puntoEquilibrio} unidades</span>
                            <span className="roi-hint">
                                Necesitas vender {proyeccion.puntoEquilibrio} unidades para recuperar la inversión
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Resumen y Acción */}
            <div className="section summary-section">
                <div className="summary-box">
                    <h5>💡 Resumen del Análisis</h5>
                    <ul>
                        <li>Inversión inicial: <strong>${inversion.inversionTotal.toFixed(0)}</strong></li>
                        <li>ROI mensual estimado: <strong>{proyeccion.roi.toFixed(0)}%</strong></li>
                        <li>Recuperas inversión vendiendo: <strong>{proyeccion.puntoEquilibrio} unidades</strong></li>
                        <li>Ganancia mensual estimada: <strong>${proyeccion.gananciaEstimada.toFixed(0)}</strong></li>
                    </ul>

                    <p className="recommendation">
                        {proyeccion.roi >= 100
                            ? '✅ Excelente inversión! El ROI supera el 100% mensual.'
                            : proyeccion.roi >= 50
                                ? '👍 Buena inversión. ROI aceptable.'
                                : '⚠️ Inversión moderada. Evaluar otras opciones.'}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default InvestmentCalculator;
