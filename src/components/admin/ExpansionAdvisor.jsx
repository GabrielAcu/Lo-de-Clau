import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { generarRecomendacion } from '../../utils/expansionCalculations';
import './ExpansionAdvisor.css';

const ExpansionAdvisor = () => {
    const [recomendacion, setRecomendacion] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadRecomendacion();
    }, []);

    const loadRecomendacion = async () => {
        try {
            setLoading(true);
            const recomendaciones = await generarRecomendacion(supabase);

            // Tomar la primera recomendación (la más recomendada)
            if (recomendaciones && recomendaciones.length > 0) {
                setRecomendacion(recomendaciones[0]);
            } else {
                setRecomendacion(null);
            }
        } catch (error) {
            console.error('Error al cargar recomendación:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="expansion-advisor loading">
                <p>Analizando oportunidades...</p>
            </div>
        );
    }

    if (!recomendacion) {
        return (
            <div className="expansion-advisor no-recommendation">
                <div className="advisor-icon">🎉</div>
                <h3>¡Todas las categorías están activas!</h3>
                <p>No hay categorías disponibles para activar en este momento.</p>
            </div>
        );
    }

    const esRecomendada = recomendacion.recomendada;

    return (
        <div className={`expansion-advisor ${esRecomendada ? 'recommended' : 'not-ready'}`}>
            <div className="advisor-header">
                <div className="advisor-icon">
                    {esRecomendada ? '💡' : '⏳'}
                </div>
                <h3>Asesor de Expansión</h3>
            </div>

            <div className="advisor-content">
                <div className="capital-info">
                    <span className="label">Capital Disponible:</span>
                    <span className="value">${recomendacion.capital_disponible.toFixed(0)}</span>
                </div>

                <div className="recommendation-card">
                    <div className="recommendation-header">
                        <h4>{esRecomendada ? 'Recomendación' : 'Próxima Categoría'}</h4>
                        <span className="category-name">{recomendacion.categoria}</span>
                    </div>

                    <div className="recommendation-stats">
                        <div className="stat-row">
                            <span className="stat-label">Inversión necesaria:</span>
                            <span className="stat-value investment">${recomendacion.inversion.toFixed(0)}</span>
                        </div>

                        {esRecomendada && (
                            <>
                                <div className="stat-row">
                                    <span className="stat-label">Respaldo después:</span>
                                    <span className="stat-value respaldo">${recomendacion.respaldo.toFixed(0)}</span>
                                </div>
                                <div className="stat-row">
                                    <span className="stat-label">% Respaldo:</span>
                                    <span className="stat-value percent">{recomendacion.porcentaje_respaldo.toFixed(0)}%</span>
                                </div>
                            </>
                        )}
                    </div>

                    <div className={`recommendation-message ${esRecomendada ? 'positive' : 'waiting'}`}>
                        <p>{recomendacion.razon}</p>
                    </div>

                    {esRecomendada && (
                        <div className="recommendation-action">
                            <a href="/admin" className="btn-go-categories">
                                Ir a Categorías
                            </a>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ExpansionAdvisor;
