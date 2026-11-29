import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import './PricingCalculator.css';

const PricingCalculator = ({ productId, onPriceUpdate }) => {
    const [product, setProduct] = useState(null);
    const [costoProd, setCostoProd] = useState(0);
    const [precioVenta, setPrecioVenta] = useState(0);
    const [margen, setMargen] = useState(60);
    const [precioSugerido, setPrecioSugerido] = useState(0);
    const [margenReal, setMargenReal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Cargar producto y calcular costo
    useEffect(() => {
        if (productId) {
            loadProductData();
        }
    }, [productId]);

    const loadProductData = async () => {
        try {
            setLoading(true);

            // Obtener producto
            const { data: productData, error: productError } = await supabase
                .from('productos')
                .select('*')
                .eq('id', productId)
                .single();

            if (productError) throw productError;

            setProduct(productData);
            setPrecioVenta(productData.precio || 0);
            const margenInicial = productData.margen_ganancia || 60;
            setMargen(margenInicial);

            // Usar costo de producción guardado en el producto
            const costo = parseFloat(productData.costo_produccion) || 0;
            setCostoProd(costo);

            // Calcular precio sugerido
            const sugerido = calcularPrecioSugerido(costo, margenInicial);
            setPrecioSugerido(sugerido);

        } catch (err) {
            console.error('Error loading product:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const calcularPrecioSugerido = (costo, margenDeseado) => {
        if (costo <= 0) return 0;

        // Precio = Costo / (1 - Margen/100)
        const precio = costo / (1 - (margenDeseado / 100));

        // Redondear a múltiplo de 50 para "precio lindo"
        return Math.ceil(precio / 50) * 50;
    };

    // Recalcular precio sugerido cuando cambia el costo o el margen
    useEffect(() => {
        setPrecioSugerido(calcularPrecioSugerido(costoProd, margen));
    }, [costoProd, margen]);

    // Calcular margen real cuando cambia el precio o el costo
    useEffect(() => {
        if (precioVenta > 0 && costoProd > 0) {
            const margenCalculado = ((precioVenta - costoProd) / precioVenta) * 100;
            setMargenReal(margenCalculado);
        } else {
            setMargenReal(0);
        }
    }, [precioVenta, costoProd]);

    const handleCostoChange = (e) => {
        const nuevoCosto = parseFloat(e.target.value) || 0;
        setCostoProd(nuevoCosto);
    };

    const handlePrecioChange = (e) => {
        const nuevoPrecio = parseFloat(e.target.value) || 0;
        setPrecioVenta(nuevoPrecio);
    };

    const handleGuardarPrecio = async () => {
        // Validar margen mínimo
        if (margenReal < 60) {
            alert('⚠️ El margen de ganancia debe ser al menos 60%');
            return;
        }

        try {
            const { error } = await supabase
                .from('productos')
                .update({
                    precio: precioVenta,
                    costo_produccion: costoProd,
                    precio_sugerido: precioSugerido,
                    margen_ganancia: margen
                })
                .eq('id', productId);

            if (error) throw error;

            alert('✅ Precio actualizado correctamente');

            if (onPriceUpdate) {
                onPriceUpdate(precioVenta);
            }
        } catch (err) {
            console.error('Error guardando precio:', err);
            alert('❌ Error al guardar el precio');
        }
    };

    const usarPrecioSugerido = () => {
        setPrecioVenta(precioSugerido);
    };

    const getEstadoMargen = () => {
        if (margenReal >= 60) return 'excelente';
        if (margenReal >= 50) return 'aceptable';
        return 'bajo';
    };

    const getMensajeMargen = () => {
        if (margenReal >= 60) return '¡Excelente!';
        if (margenReal >= 50) return 'Aceptable (pero podría ser mejor)';
        return 'Muy bajo - No recomendado';
    };

    if (loading) {
        return <div className="pricing-calculator loading">Cargando...</div>;
    }

    if (error) {
        return <div className="pricing-calculator error">Error: {error}</div>;
    }

    if (!product) {
        return <div className="pricing-calculator">Producto no encontrado</div>;
    }

    return (
        <div className="pricing-calculator">
            <div className="pricing-header">
                <h3>{product.nombre}</h3>
            </div>

            <div className="pricing-input">
                <label htmlFor="costo-produccion">💰 Costo de producción estimado:</label>
                <div className="input-group">
                    <span className="currency">$</span>
                    <input
                        id="costo-produccion"
                        type="number"
                        value={costoProd}
                        onChange={handleCostoChange}
                        min="0"
                        step="50"
                    />
                </div>
            </div>

            <div className="pricing-info">
                <div className="info-row">
                    <span className="label">💡 Precio sugerido ({margen}%):</span>
                    <span className="value suggested">${precioSugerido.toFixed(2)}</span>
                </div>
            </div>

            <div className="pricing-input">
                <label htmlFor="precio-venta">Precio de venta:</label>
                <div className="input-group">
                    <span className="currency">$</span>
                    <input
                        id="precio-venta"
                        type="number"
                        value={precioVenta}
                        onChange={handlePrecioChange}
                        min="0"
                        step="50"
                    />
                </div>
            </div>

            <div className={`margen-indicator ${getEstadoMargen()}`}>
                <div className="margen-value">
                    {margenReal > 0 ? (
                        <>
                            <span className="percentage">{margenReal.toFixed(1)}%</span>
                            <span className="label">de margen</span>
                        </>
                    ) : (
                        <span className="label">Ingresa un precio</span>
                    )}
                </div>
                <div className="margen-message">
                    {margenReal > 0 && getMensajeMargen()}
                </div>
            </div>

            {margenReal < 60 && margenReal > 0 && (
                <div className="warning-box">
                    <p className="warning-title">⚠️ Este precio es muy bajo</p>
                    <p>Con ${precioVenta.toFixed(2)} solo ganarías ${(precioVenta - costoProd).toFixed(2)} ({margenReal.toFixed(1)}%)</p>
                    <p>El precio mínimo recomendado es ${precioSugerido.toFixed(2)} (60% de ganancia)</p>
                </div>
            )}

            <div className="pricing-actions">
                <button
                    className="btn-secondary"
                    onClick={usarPrecioSugerido}
                >
                    Usar precio sugerido
                </button>
                <button
                    className="btn-primary"
                    onClick={handleGuardarPrecio}
                    disabled={margenReal < 60}
                >
                    Guardar precio
                </button>
            </div>

            <div className="pricing-breakdown">
                <h4>Desglose:</h4>
                <div className="breakdown-row">
                    <span>Costo:</span>
                    <span>${costoProd.toFixed(2)}</span>
                </div>
                <div className="breakdown-row">
                    <span>Ganancia:</span>
                    <span className="profit">${(precioVenta - costoProd).toFixed(2)}</span>
                </div>
                <div className="breakdown-row total">
                    <span>Precio final:</span>
                    <span>${precioVenta.toFixed(2)}</span>
                </div>
            </div>
        </div>
    );
};

export default PricingCalculator;
