import { getDineroDisponible, PAID_ORDER_STATUSES } from './financialCalculations';

// Helper para calcular distribución de gastos
const calcularDistribucionGastos = (gastos) => {
    const distribucion = {};
    gastos.forEach(gasto => {
        const cat = gasto.categoria || 'Otros';
        if (!distribucion[cat]) {
            distribucion[cat] = 0;
        }
        distribucion[cat] += parseFloat(gasto.monto || 0);
    });

    return Object.entries(distribucion)
        .map(([nombre, valor]) => ({ nombre, valor }))
        .sort((a, b) => b.valor - a.valor);
};

// Generar reporte mensual completo
export const generarReporteMensual = async (supabase, mes, año) => {
    try {
        const inicioMes = new Date(año, mes - 1, 1);
        const finMes = new Date(año, mes, 0, 23, 59, 59, 999);

        // Obtener ventas cobradas del mes
        const { data: ventas, error: ventasError } = await supabase
            .from('ventas')
            .select('total, detalles, estado')
            .in('estado', PAID_ORDER_STATUSES)
            .gte('fecha', inicioMes.toISOString())
            .lte('fecha', finMes.toISOString());

        if (ventasError) throw ventasError;

        // Obtener gastos del mes
        const { data: gastos, error: gastosError } = await supabase
            .from('gastos')
            .select('monto, categoria')
            .gte('fecha', inicioMes.toISOString().split('T')[0])
            .lte('fecha', finMes.toISOString().split('T')[0]);

        if (gastosError) throw gastosError;

        const totalVentas = ventas.reduce((sum, v) => sum + (parseFloat(v.total) || 0), 0);
        const totalGastos = gastos.reduce((sum, g) => sum + (parseFloat(g.monto) || 0), 0);
        const ganancia = totalVentas - totalGastos;
        const rentabilidad = totalVentas > 0 ? (ganancia / totalVentas) * 100 : 0;

        // Calcular top productos (soporta detalles.items o array directo)
        const productosVendidos = {};
        (ventas || []).forEach(venta => {
            const items = Array.isArray(venta.detalles)
                ? venta.detalles
                : (venta.detalles?.items || []);
            items.forEach(item => {
                if (!item?.nombre) return;
                const qty = Number(item.cantidad ?? item.quantity ?? 0);
                const price = Number(item.precio ?? item.precio_unitario ?? 0);
                if (!productosVendidos[item.nombre]) {
                    productosVendidos[item.nombre] = { cantidad: 0, total: 0 };
                }
                productosVendidos[item.nombre].cantidad += qty;
                productosVendidos[item.nombre].total += price * qty;
            });
        });

        const topProductos = Object.entries(productosVendidos)
            .map(([nombre, data]) => ({ nombre, ...data }))
            .sort((a, b) => b.total - a.total)
            .slice(0, 5); // Top 5

        return {
            periodo: `${mes}/${año}`,
            cantidadVentas: (ventas || []).length,
            totalVentas,
            totalGastos,
            ganancia,
            rentabilidad,
            topProductos,
            distribucionGastos: calcularDistribucionGastos(gastos || [])
        };
    } catch (error) {
        console.error("Error generando reporte mensual:", error);
        return null;
    }
};

// Calcular rentabilidad por producto
export const calcularRentabilidadProductos = async (supabase, mes, año) => {
    try {
        const inicioMes = new Date(año, mes - 1, 1);
        const finMes = new Date(año, mes, 0, 23, 59, 59, 999);

        // Necesitamos detalle de ventas y productos para saber costo
        // Nota: detalle_ventas debe tener relación con productos
        const { data: ventas, error } = await supabase
            .from('detalle_ventas')
            .select(`
                producto_id,
                cantidad,
                precio_unitario,
                subtotal,
                productos (
                    nombre,
                    costo_produccion
                )
            `)
            .gte('created_at', inicioMes.toISOString())
            .lte('created_at', finMes.toISOString());

        if (error) throw error;

        const rentabilidad = {};

        ventas.forEach(detalle => {
            if (!detalle.productos) return; // Si el producto fue borrado

            const productoNombre = detalle.productos.nombre;
            // Si costo_produccion no existe, asumimos 0 (debería tener validación)
            const costoUnitario = detalle.productos.costo_produccion || 0;
            const gananciaUnitaria = detalle.precio_unitario - costoUnitario;

            if (!rentabilidad[productoNombre]) {
                rentabilidad[productoNombre] = {
                    unidadesVendidas: 0,
                    totalVentas: 0,
                    totalCostos: 0,
                    ganancia: 0,
                    margen: 0
                };
            }

            rentabilidad[productoNombre].unidadesVendidas += detalle.cantidad;
            rentabilidad[productoNombre].totalVentas += detalle.subtotal;
            rentabilidad[productoNombre].totalCostos += costoUnitario * detalle.cantidad;
            rentabilidad[productoNombre].ganancia += gananciaUnitaria * detalle.cantidad;
        });

        // Calcular porcentajes finales
        Object.keys(rentabilidad).forEach(producto => {
            const data = rentabilidad[producto];
            data.margen = data.totalVentas > 0 ? (data.ganancia / data.totalVentas) * 100 : 0;
            // Evitar márgenes negativos raros o -Infinity si costos > ventas (posible si precio < costo)
        });

        return Object.entries(rentabilidad)
            .map(([nombre, data]) => ({ nombre, ...data }))
            .sort((a, b) => b.ganancia - a.ganancia);

    } catch (error) {
        console.error("Error calculando rentabilidad por producto:", error);
        return [];
    }
};

// Proyectar flujo de caja
export const proyectarFlujoCaja = async (supabase, mesesAdelante = 3) => {
    try {
        // Promedio últimos 3 meses
        const hace3Meses = new Date();
        hace3Meses.setMonth(hace3Meses.getMonth() - 3);

        const { data: historicoVentas } = await supabase
            .from('ventas')
            .select('total, estado')
            .in('estado', PAID_ORDER_STATUSES)
            .gte('fecha', hace3Meses.toISOString());

        const promedioVentas = historicoVentas && historicoVentas.length > 0
            ? historicoVentas.reduce((sum, v) => sum + v.total, 0) / 3
            : 0;

        const { data: historicoGastos } = await supabase
            .from('gastos')
            .select('monto')
            .gte('fecha', hace3Meses.toISOString().split('T')[0]);

        const promedioGastos = historicoGastos && historicoGastos.length > 0
            ? historicoGastos.reduce((sum, g) => sum + g.monto, 0) / 3
            : 0;

        const proyeccion = [];
        // Dinero disponible actual como base
        let saldoAcumulado = await getDineroDisponible(supabase);

        for (let i = 1; i <= mesesAdelante; i++) {
            const fecha = new Date();
            fecha.setMonth(fecha.getMonth() + i);

            // Suposición simple: Mismas ventas y gastos promedio
            const flujoNeto = promedioVentas - promedioGastos;
            saldoAcumulado += flujoNeto;

            proyeccion.push({
                mes: fecha.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' }),
                ventasEstimadas: promedioVentas,
                gastosEstimados: promedioGastos,
                saldoProyectado: saldoAcumulado
            });
        }

        return proyeccion;

    } catch (error) {
        console.error("Error proyectando flujo de caja:", error);
        return [];
    }
};
