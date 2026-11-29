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
 * Calcular inversión inicial estimada para una categoría (sin recetas)
 * Estima el costo de producir un lote inicial de 20 unidades por producto.
 * @param {Object} db - Cliente de base de datos
 * @param {number} categoriaId - ID de la categoría
 * @returns {Object} Inversión total y desglose
 */
export const calcularInversionInicial = async (db, categoriaId) => {
    try {
        const { data: productos, error: prodError } = await db
            .from('productos')
            .select('id, nombre, costo_produccion, precio')
            .eq('categoria_id', categoriaId);

        if (prodError) throw prodError;
        if (!productos || productos.length === 0) {
            return {
                inversionTotal: 0,
                detalleInversion: [],
                mensaje: 'Esta categoría no tiene productos definidos'
            };
        }

        const loteInicial = 20;
        let inversionTotal = 0;
        const detalleInversion = [];

        productos.forEach(producto => {
            const costoUnitario = parseFloat(producto.costo_produccion) || 0;
            if (costoUnitario <= 0) return;

            const costo = costoUnitario * loteInicial;
            inversionTotal += costo;
            detalleInversion.push({
                nombre: producto.nombre,
                cantidad: loteInicial,
                unidad: 'u',
                costo_unitario: costoUnitario,
                costo_total: costo
            });
        });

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
                        : 'Inversión calculada en $0 - carga el costo de producción en los productos',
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
