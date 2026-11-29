// src/utils/inventoryCalculations.js

/**
 * Obtener insumos con stock bajo
 * @param {Object} supabase - Cliente de Supabase
 * @returns {Array} Lista de insumos con stock bajo
 */
export const getInsumosStockBajo = async (supabase) => {
    try {
        const { data, error } = await supabase
            .from('insumos')
            .select('*')
            .order('stock_actual', { ascending: true });

        if (error) {
            console.error('Error al obtener insumos:', error);
            return [];
        }

        // Filtrar y clasificar insumos con stock bajo
        return data
            .filter(insumo => insumo.stock_actual < insumo.stock_minimo)
            .map(insumo => {
                const porcentajeStock = (insumo.stock_actual / insumo.stock_minimo) * 100;
                const estado = porcentajeStock < 20 ? 'CRÍTICO' : 'BAJO';
                const cantidad_a_comprar = Math.max(0, insumo.stock_minimo - insumo.stock_actual);

                return {
                    ...insumo,
                    estado,
                    porcentajeStock: Math.round(porcentajeStock),
                    cantidad_a_comprar
                };
            })
            .sort((a, b) => {
                // Ordenar: CRÍTICO primero, luego por stock más bajo
                if (a.estado === 'CRÍTICO' && b.estado !== 'CRÍTICO') return -1;
                if (a.estado !== 'CRÍTICO' && b.estado === 'CRÍTICO') return 1;
                return a.porcentajeStock - b.porcentajeStock;
            });
    } catch (error) {
        console.error('Error en getInsumosStockBajo:', error);
        return [];
    }
};

/**
 * Generar lista de compras automática
 * @param {Object} supabase - Cliente de Supabase
 * @returns {Array} Lista de compras sugerida
 */
export const generarListaCompras = async (supabase) => {
    try {
        const insumosBajos = await getInsumosStockBajo(supabase);

        return insumosBajos.map(insumo => ({
            insumo_id: insumo.id,
            nombre: insumo.nombre,
            unidad: insumo.unidad,
            stock_actual: insumo.stock_actual,
            stock_minimo: insumo.stock_minimo,
            cantidad_sugerida: Math.ceil(insumo.cantidad_a_comprar),
            costo_unitario: insumo.costo_unitario || 0,
            costo_estimado: Math.ceil(insumo.cantidad_a_comprar) * (insumo.costo_unitario || 0),
            prioridad: insumo.estado === 'CRÍTICO' ? 1 : 2,
            estado: insumo.estado
        }));
    } catch (error) {
        console.error('Error en generarListaCompras:', error);
        return [];
    }
};

/**
 * Obtener todos los insumos con su estado de stock
 * @param {Object} supabase - Cliente de Supabase
 * @returns {Array} Lista de insumos con estado
 */
export const getInsumosConEstado = async (supabase) => {
    try {
        const { data, error } = await supabase
            .from('insumos')
            .select('*')
            .order('nombre');

        if (error) {
            console.error('Error al obtener insumos:', error);
            return [];
        }

        return data.map(insumo => {
            const porcentajeStock = (insumo.stock_actual / insumo.stock_minimo) * 100;
            let estado = 'OK';

            if (insumo.stock_actual < insumo.stock_minimo * 0.2) {
                estado = 'CRÍTICO';
            } else if (insumo.stock_actual < insumo.stock_minimo) {
                estado = 'BAJO';
            }

            return {
                ...insumo,
                estado,
                porcentajeStock: Math.round(porcentajeStock),
                cantidad_a_comprar: Math.max(0, insumo.stock_minimo - insumo.stock_actual)
            };
        });
    } catch (error) {
        console.error('Error en getInsumosConEstado:', error);
        return [];
    }
};
