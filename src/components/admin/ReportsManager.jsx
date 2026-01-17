import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { generarReporteMensual, calcularRentabilidadProductos } from '../../utils/reportCalculations';
import { Download, FileText, TrendingUp, Calendar } from 'lucide-react';
import './ReportsManager.css';

const ReportsManager = () => {
    const [activeTab, setActiveTab] = useState('mensual');
    const [loading, setLoading] = useState(false);
    const [reporteMensual, setReporteMensual] = useState(null);
    const [rentabilidadProductos, setRentabilidadProductos] = useState([]);

    // Fecha seleccionada (por defecto mes actual)
    const [selectedDate, setSelectedDate] = useState(() => {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    });

    useEffect(() => {
        loadData();
    }, [selectedDate, activeTab]);

    const loadData = async () => {
        setLoading(true);
        try {
            const [year, month] = selectedDate.split('-').map(Number);

            if (activeTab === 'mensual') {
                const data = await generarReporteMensual(supabase, month, year);
                setReporteMensual(data);
            } else if (activeTab === 'rentabilidad') {
                const data = await calcularRentabilidadProductos(supabase, month, year);
                setRentabilidadProductos(data);
            }
        } catch (error) {
            console.error('Error cargando reportes:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('es-AR', {
            style: 'currency',
            currency: 'ARS',
            maximumFractionDigits: 0
        }).format(amount);
    };

    return (
        <div className="reports-manager">
            <div className="reports-header no-print">
                <h2>📊 Centro de Reportes</h2>
                <div className="header-controls">
                    <div className="date-selector">
                        <Calendar size={20} />
                        <input
                            type="month"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                        />
                    </div>
                    <button onClick={handlePrint} className="btn-print" title="Imprimir o guardar como PDF">
                        <Download size={20} />
                        Exportar PDF
                    </button>
                </div>
            </div>

            <div className="reports-tabs no-print">
                <button
                    className={`tab-btn ${activeTab === 'mensual' ? 'active' : ''}`}
                    onClick={() => setActiveTab('mensual')}
                >
                    <FileText size={18} /> Resumen Mensual
                </button>
                <button
                    className={`tab-btn ${activeTab === 'rentabilidad' ? 'active' : ''}`}
                    onClick={() => setActiveTab('rentabilidad')}
                >
                    <TrendingUp size={18} /> Rentabilidad por Producto
                </button>
            </div>

            <div className="report-content">
                {loading ? (
                    <div className="loading-state">Generando reporte...</div>
                ) : activeTab === 'mensual' && reporteMensual ? (
                    <div className="monthly-report">
                        <div className="report-title-print only-print">
                            <h2>Resumen Mensual de Gestión</h2>
                            <p>Periodo: {reporteMensual.periodo}</p>
                        </div>

                        <div className="financial-summary-grid">
                            <div className="summary-card total-sales">
                                <h3>Ventas Totales</h3>
                                <div className="value">{formatCurrency(reporteMensual.totalVentas)}</div>
                            </div>
                            <div className="summary-card total-expenses">
                                <h3>Gastos Totales</h3>
                                <div className="value">{formatCurrency(reporteMensual.totalGastos)}</div>
                            </div>
                            <div className="summary-card net-profit">
                                <h3>Ganancia Neta</h3>
                                <div className={`value ${reporteMensual.ganancia >= 0 ? 'positive' : 'negative'}`}>
                                    {formatCurrency(reporteMensual.ganancia)}
                                </div>
                            </div>
                            <div className="summary-card profitability">
                                <h3>Rentabilidad</h3>
                                <div className="value">{reporteMensual.rentabilidad.toFixed(1)}%</div>
                            </div>
                        </div>

                        <div className="report-sections">
                            <div className="section top-products">
                                <h3>🏆 Top Productos Más Vendidos</h3>
                                <div className="product-list">
                                    {reporteMensual.topProductos.map((prod, idx) => (
                                        <div key={idx} className="product-item">
                                            <span className="rank">#{idx + 1}</span>
                                            <span className="name">{prod.nombre}</span>
                                            <span className="stats">
                                                {prod.cantidad} un. • {formatCurrency(prod.total)}
                                            </span>
                                        </div>
                                    ))}
                                    {reporteMensual.topProductos.length === 0 && (
                                        <p className="no-data">No hay datos de ventas en este periodo.</p>
                                    )}
                                </div>
                            </div>

                            <div className="section expense-distribution">
                                <h3>📉 Distribución de Gastos</h3>
                                <div className="expense-list">
                                    {reporteMensual.distribucionGastos.map((gasto, idx) => (
                                        <div key={idx} className="expense-item">
                                            <div className="expense-info">
                                                <span className="name">{gasto.nombre}</span>
                                                <span className="amount">{formatCurrency(gasto.valor)}</span>
                                            </div>
                                            <div className="progress-bar">
                                                <div
                                                    className="progress"
                                                    style={{ width: `${(gasto.valor / reporteMensual.totalGastos) * 100}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    ))}
                                    {reporteMensual.distribucionGastos.length === 0 && (
                                        <p className="no-data">No hay gastos registrados en este periodo.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : activeTab === 'rentabilidad' ? (
                    <div className="profitability-report">
                        <div className="report-title-print only-print">
                            <h2>Reporte de Rentabilidad por Producto</h2>
                            <p>Periodo: {selectedDate}</p>
                        </div>

                        <div className="table-responsive">
                            <table className="profit-table">
                                <thead>
                                    <tr>
                                        <th>Producto</th>
                                        <th className="text-right">Unidades</th>
                                        <th className="text-right">Ventas ($)</th>
                                        <th className="text-right">Costo ($)</th>
                                        <th className="text-right">Ganancia ($)</th>
                                        <th className="text-center">Margen %</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rentabilidadProductos.map((prod, idx) => (
                                        <tr key={idx}>
                                            <td className="font-medium">{prod.nombre}</td>
                                            <td className="text-right">{prod.unidadesVendidas}</td>
                                            <td className="text-right">{formatCurrency(prod.totalVentas)}</td>
                                            <td className="text-right text-red">{formatCurrency(prod.totalCostos)}</td>
                                            <td className="text-right text-green font-bold">{formatCurrency(prod.ganancia)}</td>
                                            <td className="text-center">
                                                <span className={`badge-margin ${prod.margen >= 60 ? 'excellent' :
                                                    prod.margen >= 40 ? 'good' : 'warning'
                                                    }`}>
                                                    {prod.margen.toFixed(1)}%
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                    {rentabilidadProductos.length === 0 && (
                                        <tr>
                                            <td colSpan="6" className="text-center p-4">No hay datos para este periodo.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : null}
            </div>
        </div>
    );
};

export default ReportsManager;
