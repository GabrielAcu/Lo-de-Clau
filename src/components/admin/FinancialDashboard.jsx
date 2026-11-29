import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import StatCard from './shared/StatCard';
import SimpleChart from './shared/SimpleChart';
import {
    getVentasMesActual,
    getGastosMesActual,
    getDineroDisponible,
    getRentabilidad,
    getDistribucionGastos,
    getHistoricoFinanciero
} from '../../utils/financialCalculations';
import './FinancialDashboard.css';

const FinancialDashboard = () => {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        ventas: 0,
        gastos: 0,
        disponible: 0,
        rentabilidad: 0,
        distribucion: [],
        historico: []
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [ventas, gastos, distribucion, historico] = await Promise.all([
                getVentasMesActual(supabase),
                getGastosMesActual(supabase),
                getDistribucionGastos(supabase),
                getHistoricoFinanciero(supabase)
            ]);

            const disponible = ventas - gastos;
            const rentabilidad = ventas > 0 ? ((ventas - gastos) / ventas) * 100 : 0;

            setStats({
                ventas,
                gastos,
                disponible,
                rentabilidad,
                distribucion,
                historico
            });
        } catch (error) {
            console.error("Error fetching financial data:", error);
        } finally {
            setLoading(false);
        }
    };

    const getRentabilidadStatus = (val) => {
        if (val > 30) return { label: '✅ Estás ganando bien', class: 'rentabilidad-excelente' };
        if (val > 15) return { label: '⚠️ Rentabilidad aceptable', class: 'rentabilidad-aceptable' };
        return { label: '❌ Cuidado: Rentabilidad baja', class: 'rentabilidad-baja' };
    };

    const status = getRentabilidadStatus(stats.rentabilidad);

    if (loading) {
        return <div className="loading-container">Cargando datos financieros...</div>;
    }

    return (
        <div className="financial-dashboard">
            <div className="dashboard-header">
                <h2>Control Financiero</h2>
                <button className="refresh-btn" onClick={fetchData}>Actualizar</button>
            </div>

            <div className="stats-grid">
                <div className="main-stat">
                    <StatCard
                        icon="💰"
                        title="DINERO DISPONIBLE PARA GASTAR"
                        value={`$${stats.disponible.toLocaleString('es-AR')}`}
                        subtitle={stats.disponible < 0 ? 'Inversión inicial pendiente de recuperar' : '(Ventas del mes - Gastos del mes)'}
                        color={stats.disponible >= 0 ? 'green' : 'red'}
                        size="large"
                    />
                </div>

                <StatCard
                    icon="📈"
                    title="Ventas del Mes"
                    value={`$${stats.ventas.toLocaleString()}`}
                    color="blue"
                />

                <StatCard
                    icon="📉"
                    title="Gastos del Mes"
                    value={`$${stats.gastos.toLocaleString()}`}
                    color="red"
                />

                <div className="chart-card">
                    <h3>RENTABILIDAD DEL MES</h3>
                    <div className="rentabilidad-value" style={{ fontSize: '2rem', fontWeight: 'bold' }}>
                        {stats.rentabilidad.toFixed(1)}% de ganancia
                    </div>
                    <div className={`rentabilidad-indicator ${status.class}`}>
                        {status.label}
                    </div>
                </div>
            </div>

            <div className="charts-grid">
                <div className="chart-card">
                    <h3>Ingresos vs Gastos (histórico)</h3>
                    <SimpleChart
                        type="line"
                        data={stats.historico}
                        xKey="mes"
                        yKey="ventas"
                        colors={['#4facfe', '#ff0844']}
                    />
                </div>

                <div className="chart-card">
                    <h3>Distribución de Gastos</h3>
                    <SimpleChart
                        type="pie"
                        data={stats.distribucion}
                        xKey="name"
                        yKey="value"
                        colors={['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8']}
                    />
                </div>
            </div>
        </div>
    );
};

export default FinancialDashboard;
