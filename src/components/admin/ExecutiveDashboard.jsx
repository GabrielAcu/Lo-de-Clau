import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { generarReporteMensual, proyectarFlujoCaja } from '../../utils/reportCalculations';
import { TrendingUp, DollarSign, AlertTriangle, Package, Calendar } from 'lucide-react';
import SimpleChart from './shared/SimpleChart'; // Reusing or creating a simple chart component
import ExpansionAdvisor from './ExpansionAdvisor';
import './ExecutiveDashboard.css';
import { Link } from 'react-router-dom';

const ExecutiveDashboard = ({ setActiveView }) => {
    const [loading, setLoading] = useState(true);
    const [kpis, setKpis] = useState({
        ventasMes: 0,
        gastosMes: 0,
        gananciaMes: 0,
        margen: 0,
        ventasHoy: 0,
        pedidosHoy: 0
    });
    const [alertas, setAlertas] = useState([]);
    const [chartData, setChartData] = useState([]);
    const [projection, setProjection] = useState([]);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        setLoading(true);
        try {
            const now = new Date();
            const mes = now.getMonth() + 1;
            const anio = now.getFullYear();

            // 1. Reporte Financiero Mensual
            const reporte = await generarReporteMensual(supabase, mes, anio);

            // 2. Ventas de Hoy
            const startOfDay = new Date();
            startOfDay.setHours(0, 0, 0, 0);

            const { data: ventasHoyData } = await supabase
                .from('ventas')
                .select('total')
                .gte('fecha', startOfDay.toISOString());

            const ventasHoy = ventasHoyData?.reduce((sum, v) => sum + v.total, 0) || 0;
            const pedidosHoy = ventasHoyData?.length || 0;

            setKpis({
                ventasMes: reporte?.totalVentas || 0,
                gastosMes: reporte?.totalGastos || 0,
                gananciaMes: reporte?.ganancia || 0,
                margen: reporte?.rentabilidad || 0,
                ventasHoy,
                pedidosHoy
            });

            // 3. Alertas de Stock Bajo (Simulando checkeo rápido)
            // Esto idealmente vendría de una vista o función helper ligera
            const { data: stockBajo } = await supabase
                .from('insumos')
                .select('nombre, stock_actual, stock_minimo')
                .lt('stock_actual', supabase.raw('stock_minimo')); // Supabase raw check or simplified logic

            // Mejor usamos la helper si la expusimos, sino fetch simple
            // Fetch simple for alerts
            const lowStockAlerts = (stockBajo || [])
                .filter(i => i.stock_actual < i.stock_minimo)
                .map(i => ({ type: 'stock', message: `Stock bajo: ${i.nombre} (${i.stock_actual}kg)`, key: i.nombre }));

            setAlertas(lowStockAlerts);

            // 4. Datos para Gráfico (Últimos 6 meses)
            // Simplificado: generar datos dummy o reales si hay
            // Usamos proyectarFlujoCaja para obtener histórico cercano si la función lo permite, 
            // sino hacemos fetch manual rápido de 6 meses
            // Por simplicidad para el sprint, usaremos proyección futura como "Tendencia"
            const proyeccion = await proyectarFlujoCaja(supabase, 3);
            setProjection(proyeccion);

            // Chart Data: combinar mes actual + proyección
            const chartDataFormatted = [
                { name: 'Actual', ventas: reporte?.totalVentas || 0, gastos: reporte?.totalGastos || 0 },
                ...proyeccion.map(p => ({
                    name: p.mes.split(' ')[0], // Nombre del mes
                    ventas: p.ventasEstimadas,
                    gastos: p.gastosEstimados
                }))
            ];
            setChartData(chartDataFormatted);

        } catch (error) {
            console.error("Error loading dashboard:", error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (val) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(val);

    return (
        <div className="executive-dashboard">
            <header className="dashboard-header">
                <div>
                    <h2>🎯 Vista Ejecutiva</h2>
                    <p className="subtitle">Resumen del estado del negocio</p>
                </div>
                <div className="date-badge">
                    <Calendar size={16} />
                    {new Date().toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })}
                </div>
            </header>

            {loading ? (
                <div className="loading-skeleton">Cargando indicadores...</div>
            ) : (
                <>
                    {/* KPI Cards */}
                    <div className="kpi-grid">
                        <div className="kpi-card sales">
                            <div className="icon"><DollarSign /></div>
                            <div className="content">
                                <span className="label">Ventas Mes</span>
                                <span className="value">{formatCurrency(kpis.ventasMes)}</span>
                                <span className="subtext">Hoy: {formatCurrency(kpis.ventasHoy)}</span>
                            </div>
                        </div>
                        <div className="kpi-card profit">
                            <div className="icon"><TrendingUp /></div>
                            <div className="content">
                                <span className="label">Ganancia Neta</span>
                                <span className={`value ${kpis.gananciaMes >= 0 ? 'pos' : 'neg'}`}>
                                    {formatCurrency(kpis.gananciaMes)}
                                </span>
                                <span className="subtext">Margen: {kpis.margen.toFixed(1)}%</span>
                            </div>
                        </div>
                        <div className="kpi-card orders">
                            <div className="icon"><Package /></div>
                            <div className="content">
                                <span className="label">Pedidos Mes</span>
                                {/* Estimación simple basada en ventas hoy * 30 o dato real si lo tuviéramos */}
                                <span className="value">{kpis.pedidosHoy * 30 /* Proyección simple */}</span>
                                <span className="subtext">{kpis.pedidosHoy} pedidos hoy</span>
                            </div>
                        </div>
                    </div>

                    <div className="dashboard-main-grid">
                        {/* Left Column: Charts & Trends */}
                        <div className="dashboard-column main">
                            <div className="chart-section">
                                <h3>📈 Proyección Trimestral</h3>
                                <div className="chart-container" style={{ height: '300px' }}>
                                    <SimpleChart
                                        type="bar"
                                        data={chartData}
                                        xKey="name"
                                        yKey={['ventas', 'gastos']}
                                        colors={['#667eea', '#ff6b6b']}
                                    />
                                </div>
                            </div>

                            <div className="alerts-section">
                                <h3>🚨 Alertas y Estado</h3>
                                {alertas.length > 0 ? (
                                    <ul className="alerts-list">
                                        {alertas.map((alert, i) => (
                                            <li key={i} className={`alert-item ${alert.type}`}>
                                                <AlertTriangle size={16} />
                                                {alert.message}
                                                {alert.type === 'stock' && (
                                                    <button onClick={() => setActiveView('inventory')} className="action-link">Ver Inventario</button>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="no-alerts">✅ Todo en orden. No hay alertas críticas.</p>
                                )}
                            </div>
                        </div>

                        {/* Right Column: Advisor & Opportunities */}
                        <div className="dashboard-column side">
                            <ExpansionAdvisor compact={true} />

                            <div className="quick-actions-card">
                                <h3>⚡ Acciones Rápidas</h3>
                                <button onClick={() => setActiveView('products')} className="quick-btn">Nuevo Producto</button>
                                <button onClick={() => setActiveView('purchases')} className="quick-btn">Registrar Compra</button>
                                <button onClick={() => setActiveView('reports')} className="quick-btn highlight">Ver Reportes</button>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default ExecutiveDashboard;
