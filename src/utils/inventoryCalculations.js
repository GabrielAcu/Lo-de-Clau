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
 * Calcular stock necesario para N ventas de un producto
 * @param {Object} supabase - Cliente de Supabase
 * @param {number} productoId - ID del producto
 * @param {number} cantidadVentas - Cantidad de ventas proyectadas
 * @returns {Array} Stock necesario por insumo
 */
export const calcularStockNecesario = async (supabase, productoId, cantidadVentas) => {
    try {
        const { data: receta, error } = await supabase
            .from('recetas')
            .select('insumo_id, cantidad, insumos(nombre, unidad, stock_actual)')
            .eq('producto_id', productoId);

        if (error) {
            console.error('Error al obtener receta:', error);
            return [];
        }

        return receta.map(item => ({
            insumo_id: item.insumo_id,
            nombre: item.insumos.nombre,
            unidad: item.insumos.unidad,
            cantidad_por_unidad: item.cantidad,
            cantidad_necesaria: item.cantidad * cantidadVentas,
            stock_actual: item.insumos.stock_actual,
            suficiente: item.insumos.stock_actual >= (item.cantidad * cantidadVentas)
        }));
    } catch (error) {
        console.error('Error en calcularStockNecesario:', error);
        return [];
    }
};

/**
 * Calcular costo total de una receta
 * @param {Object} supabase - Cliente de Supabase
 * @param {number} productoId - ID del producto
 * @returns {number} Costo total de producción
 */
export const calcularCostoReceta = async (supabase, productoId) => {
    try {
        const { data: receta, error } = await supabase
            .from('recetas')
            .select('cantidad, insumos(costo_unitario)')
            .eq('producto_id', productoId);

        if (error || !receta) {
            console.error('Error al calcular costo:', error);
            return 0;
        }

        return receta.reduce((total, item) => {
            const costoUnitario = item.insumos?.costo_unitario || 0;
            return total + (item.cantidad * costoUnitario);
        }, 0);
    } catch (error) {
        console.error('Error en calcularCostoReceta:', error);
        return 0;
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
