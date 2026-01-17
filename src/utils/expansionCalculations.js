// src/utils/expansionCalculations.js

import { getDineroDisponible } from './financialCalculations';

/**
 * Obtener capital disponible para expansión
 * @param {Object} supabase - Cliente de Supabase
 * @returns {number} Capital disponible
 */
export const getCapitalDisponible = async (supabase) => {
    try {
        return await getDineroDisponible(supabase);
    } catch (error) {
        console.error('Error al obtener capital disponible:', error);
        return 0;
    }
};

/**
 * Calcular inversión inicial necesaria para una categoría
 * @param {Object} supabase - Cliente de Supabase
 * @param {number} categoriaId - ID de la categoría
 * @returns {Object} Inversión total y desglose
 */
export const calcularInversionInicial = async (supabase, categoriaId) => {
    try {
        // Obtener productos de la categoría
        const { data: productos, error: prodError } = await supabase
            .from('productos')
            .select('id, nombre')
            .eq('categoria_id', categoriaId);

        if (prodError) throw prodError;
        if (!productos || productos.length === 0) {
            return {
                inversionTotal: 0,
                detalleInversion: [],
                mensaje: 'Esta categoría no tiene productos definidos'
            };
        }

        // Mapa para acumular insumos necesarios
        const insumosNecesarios = new Map();

        // Para cada producto, obtener su receta
        for (const producto of productos) {
            const { data: receta, error: recetaError } = await supabase
                .from('recetas')
                .select(`
          insumo_id,
          cantidad,
          insumos (
            nombre,
            unidad,
            costo_unitario,
            stock_minimo
          )
        `)
                .eq('producto_id', producto.id);

            if (recetaError) {
                console.error(`Error al obtener receta de ${producto.nombre}:`, recetaError);
                continue;
            }

            if (!receta || receta.length === 0) {
                console.warn(`Producto ${producto.nombre} no tiene receta definida`);
                continue;
            }

            // Acumular insumos necesarios
            receta.forEach(item => {
                const insumoId = item.insumo_id;
                const stockMinimo = item.insumos?.stock_minimo || 0;
                const costoUnitario = item.insumos?.costo_unitario || 0;

                if (!insumosNecesarios.has(insumoId)) {
                    insumosNecesarios.set(insumoId, {
                        nombre: item.insumos?.nombre || 'Desconocido',
                        cantidad: stockMinimo,
                        costo_unitario: costoUnitario,
                        unidad: item.insumos?.unidad || 'u'
                    });
                }
            });
        }

        // Calcular inversión total
        let inversionTotal = 0;
        const detalleInversion = [];

        insumosNecesarios.forEach(insumo => {
            const costo = insumo.cantidad * insumo.costo_unitario;
            inversionTotal += costo;
            detalleInversion.push({
                nombre: insumo.nombre,
                cantidad: insumo.cantidad,
                unidad: insumo.unidad,
                costo_unitario: insumo.costo_unitario,
                costo_total: costo
            });
        });

        // Ordenar por costo total descendente
        detalleInversion.sort((a, b) => b.costo_total - a.costo_total);

        return {
            inversionTotal,
            detalleInversion,
            cantidadInsumos: detalleInversion.length
        };
    } catch (error) {
        console.error('Error en calcularInversionInicial:', error);
        return {
            inversionTotal: 0,
            detalleInversion: [],
            error: error.message
        };
    }
};

/**
 * Generar recomendación de expansión
 * @param {Object} supabase - Cliente de Supabase
 * @returns {Array} Lista de recomendaciones por categoría
 */
export const generarRecomendacion = async (supabase) => {
    try {
        // Obtener capital disponible
        const capitalDisponible = await getCapitalDisponible(supabase);

        // Obtener categorías inactivas
        const { data: categoriasInactivas, error } = await supabase
            .from('categorias')
            .select('id, nombre, orden')
            .eq('activa', false)
            .order('orden');

        if (error) throw error;
        if (!categoriasInactivas || categoriasInactivas.length === 0) {
            return [];
        }

        // Calcular inversión para cada categoría
        const recomendaciones = [];

        for (const categoria of categoriasInactivas) {
            const { inversionTotal, detalleInversion } = await calcularInversionInicial(
                supabase,
                categoria.id
            );

            // Calcular si es recomendable (dejar 15% de respaldo)
            const inversionMaxima = capitalDisponible * 0.85;
            const esRecomendada = inversionTotal > 0 && inversionTotal <= inversionMaxima;
            const respaldo = capitalDisponible - inversionTotal;

            recomendaciones.push({
                categoria_id: categoria.id,
                categoria: categoria.nombre,
                inversion: inversionTotal,
                capital_disponible: capitalDisponible,
                respaldo: respaldo,
                porcentaje_respaldo: capitalDisponible > 0 ? (respaldo / capitalDisponible) * 100 : 0,
                recomendada: esRecomendada,
                razon: esRecomendada
                    ? `Tienes capital suficiente y dejarías $${respaldo.toFixed(0)} de respaldo`
                    : inversionTotal > capitalDisponible
                        ? `Te faltan $${(inversionTotal - capitalDisponible).toFixed(0)}`
                        : 'Inversión calculada en $0 - verifica que los productos tengan recetas',
                detalleInversion
            });
        }

        // Ordenar: primero las recomendadas, luego por inversión ascendente
        recomendaciones.sort((a, b) => {
            if (a.recomendada && !b.recomendada) return -1;
            if (!a.recomendada && b.recomendada) return 1;
            return a.inversion - b.inversion;
        });

        return recomendaciones;
    } catch (error) {
        console.error('Error en generarRecomendacion:', error);
        return [];
    }
};

/**
 * Proyectar ventas de una categoría
 * @param {Object} supabase - Cliente de Supabase
 * @param {number} categoriaId - ID de la categoría
 * @returns {Object} Proyección de ventas
 */
export const proyectarVentas = async (supabase, categoriaId) => {
    try {
        const { data: productos, error } = await supabase
            .from('productos')
            .select('precio')
            .eq('categoria_id', categoriaId);

        if (error) throw error;
        if (!productos || productos.length === 0) {
            return {
                unidadesEstimadas: 0,
                precioPromedio: 0,
                ingresosEstimados: 0,
                mensaje: 'No hay productos en esta categoría'
            };
        }

        // Calcular precio promedio
        const precioPromedio = productos.reduce((sum, p) => sum + p.precio, 0) / productos.length;

        // Estimación conservadora: 100 unidades por mes
        const unidadesEstimadas = 100;
        const ingresosEstimados = precioPromedio * unidadesEstimadas;

        // Obtener inversión para calcular ROI
        const { inversionTotal } = await calcularInversionInicial(supabase, categoriaId);

        // Estimar ganancia (asumiendo margen del 60%)
        const gananciaEstimada = ingresosEstimados * 0.6;
        const roi = inversionTotal > 0 ? (gananciaEstimada / inversionTotal) * 100 : 0;

        return {
            unidadesEstimadas,
            precioPromedio,
            ingresosEstimados,
            gananciaEstimada,
            roi,
            puntoEquilibrio: inversionTotal > 0 ? Math.ceil(inversionTotal / (precioPromedio * 0.6)) : 0
        };
    } catch (error) {
        console.error('Error en proyectarVentas:', error);
        return {
            unidadesEstimadas: 0,
            precioPromedio: 0,
            ingresosEstimados: 0,
            error: error.message
        };
    }
};
