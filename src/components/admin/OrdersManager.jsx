import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../context/ToastContext';
import { RefreshCw, Clock, Flame, Truck, CheckCircle2, XCircle, RotateCcw, Phone, MapPin } from 'lucide-react';

const STATUS_META = {
    pendiente: {
        label: 'Pendiente',
        color: '#f59e0b',
        bg: 'rgba(245, 158, 11, 0.16)',
        border: 'rgba(245, 158, 11, 0.4)',
        icon: Clock
    },
    en_preparacion: {
        label: 'En preparación',
        color: '#fb923c',
        bg: 'rgba(251, 146, 60, 0.16)',
        border: 'rgba(251, 146, 60, 0.4)',
        icon: Flame
    },
    en_camino: {
        label: 'En camino / Listo',
        color: '#38bdf8',
        bg: 'rgba(56, 189, 248, 0.16)',
        border: 'rgba(56, 189, 248, 0.4)',
        icon: Truck
    },
    entregado: {
        label: 'Entregado (Cobrado)',
        color: '#4ade80',
        bg: 'rgba(74, 222, 128, 0.16)',
        border: 'rgba(74, 222, 128, 0.4)',
        icon: CheckCircle2
    },
    completada: {
        label: 'Cobrado en Mostrador',
        color: '#4ade80',
        bg: 'rgba(74, 222, 128, 0.16)',
        border: 'rgba(74, 222, 128, 0.4)',
        icon: CheckCircle2
    },
    no_entregado: {
        label: 'No entregado (Volvió)',
        color: '#f87171',
        bg: 'rgba(248, 113, 113, 0.16)',
        border: 'rgba(248, 113, 113, 0.4)',
        icon: RotateCcw
    },
    cancelado: {
        label: 'Cancelado',
        color: '#9ca3af',
        bg: 'rgba(156, 163, 175, 0.16)',
        border: 'rgba(156, 163, 175, 0.35)',
        icon: XCircle
    }
};

const ACTIVE_STATUSES = ['pendiente', 'en_preparacion', 'en_camino'];
const PAID_STATUSES = ['entregado', 'completada'];
const FAILED_STATUSES = ['no_entregado', 'cancelado'];

const OrdersManager = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('activos'); // activos | entregados | cancelados | todos
    const [updatingId, setUpdatingId] = useState(null);
    const toast = useToast();

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('ventas')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(100);

            if (error) throw error;
            setOrders(data || []);
        } catch (err) {
            console.error('Error cargando pedidos:', err);
            toast.error('No se pudieron cargar los pedidos');
        } finally {
            setLoading(false);
        }
    };

    const updateOrderStatus = async (order, newStatus, askReason = false) => {
        let updatedNotes = order.notas || '';

        if (askReason) {
            const motivo = window.prompt(
                newStatus === 'no_entregado'
                    ? '¿Por qué no se pudo entregar? (ej: No atendió el timbre)'
                    : '¿Motivo de la cancelación? (opcional)',
                ''
            );
            if (motivo === null) return; // Usuario apretó cancelar en el prompt
            if (motivo.trim()) {
                const prefix = newStatus === 'no_entregado' ? 'Volvió: ' : 'Cancelado: ';
                updatedNotes = updatedNotes ? `${updatedNotes} | ${prefix}${motivo.trim()}` : `${prefix}${motivo.trim()}`;
            }
        }

        setUpdatingId(order.id);
        try {
            const { error } = await supabase
                .from('ventas')
                .update({
                    estado: newStatus,
                    notas: updatedNotes
                })
                .eq('id', order.id);

            if (error) throw error;

            setOrders((prev) =>
                prev.map((o) => (o.id === order.id ? { ...o, estado: newStatus, notas: updatedNotes } : o))
            );

            const label = STATUS_META[newStatus]?.label || newStatus;
            if (newStatus === 'entregado') {
                toast.success(`Pedido #${order.id} marcado como Entregado. Ya suma en Finanzas.`);
            } else if (newStatus === 'no_entregado' || newStatus === 'cancelado') {
                toast.warning(`Pedido #${order.id}: ${label}. No suma en Finanzas.`);
            } else {
                toast.success(`Pedido #${order.id} pasó a "${label}".`);
            }
        } catch (err) {
            console.error('Error actualizando estado:', err);
            toast.error('Error al actualizar el estado del pedido');
        } finally {
            setUpdatingId(null);
        }
    };

    const activeCount = orders.filter((o) => ACTIVE_STATUSES.includes(o.estado)).length;
    const paidCount = orders.filter((o) => PAID_STATUSES.includes(o.estado)).length;
    const failedCount = orders.filter((o) => FAILED_STATUSES.includes(o.estado)).length;

    const filteredOrders = orders.filter((o) => {
        if (filter === 'activos') return ACTIVE_STATUSES.includes(o.estado);
        if (filter === 'entregados') return PAID_STATUSES.includes(o.estado);
        if (filter === 'cancelados') return FAILED_STATUSES.includes(o.estado);
        return true;
    });

    const getOrderItems = (order) => {
        if (Array.isArray(order.detalles)) return order.detalles;
        if (Array.isArray(order.detalles?.items)) return order.detalles.items;
        return [];
    };

    return (
        <div style={{ padding: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
                <div>
                    <h2 style={{ margin: 0, color: '#fff', fontSize: '1.6rem' }}>Gestión de Pedidos</h2>
                    <p style={{ margin: '4px 0 0', color: '#9ca3af', fontSize: '0.9rem' }}>
                        Solo los pedidos marcados como <strong style={{ color: '#4ade80' }}>Entregados / Cobrados</strong> suman dinero en Finanzas.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={fetchOrders}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 16px',
                        borderRadius: '10px',
                        background: 'rgba(255,255,255,0.08)',
                        border: '1px solid rgba(255,255,255,0.15)',
                        color: '#fff',
                        cursor: 'pointer',
                        fontWeight: 600
                    }}
                >
                    <RefreshCw size={16} /> Actualizar
                </button>
            </div>

            {/* Filtros por estado */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '20px' }}>
                {[
                    { id: 'activos', label: `Activos (${activeCount})`, highlight: activeCount > 0 },
                    { id: 'entregados', label: `Entregados / Cobrados (${paidCount})` },
                    { id: 'cancelados', label: `Cancelados / Devueltos (${failedCount})` },
                    { id: 'todos', label: `Todos (${orders.length})` }
                ].map((tab) => {
                    const isSelected = filter === tab.id;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setFilter(tab.id)}
                            style={{
                                padding: '9px 16px',
                                borderRadius: '999px',
                                border: isSelected ? '1px solid #e44d26' : '1px solid rgba(255,255,255,0.12)',
                                background: isSelected ? '#e44d26' : 'rgba(255,255,255,0.05)',
                                color: '#fff',
                                fontWeight: 600,
                                fontSize: '0.88rem',
                                cursor: 'pointer'
                            }}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '40px', color: '#9ca3af' }}>Cargando pedidos...</div>
            ) : filteredOrders.length === 0 ? (
                <div style={{
                    textAlign: 'center',
                    padding: '48px 20px',
                    background: 'rgba(255,255,255,0.03)',
                    borderRadius: '16px',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: '#9ca3af'
                }}>
                    <p style={{ margin: 0, fontSize: '1rem' }}>
                        {filter === 'activos'
                            ? '🎉 No tenés pedidos pendientes en este momento.'
                            : 'No hay pedidos en esta vista.'}
                    </p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
                    {filteredOrders.map((order) => {
                        const meta = STATUS_META[order.estado] || STATUS_META.pendiente;
                        const StatusIcon = meta.icon;
                        const items = getOrderItems(order);
                        const isBusy = updatingId === order.id;
                        const direccion = order.detalles?.direccion_envio;

                        return (
                            <div
                                key={order.id}
                                style={{
                                    background: 'rgba(255,255,255,0.04)',
                                    border: `1px solid ${meta.border}`,
                                    borderRadius: '16px',
                                    padding: '18px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'space-between',
                                    gap: '14px'
                                }}
                            >
                                <div>
                                    {/* Cabecera tarjeta */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                                        <span style={{ fontWeight: 700, color: '#fff', fontSize: '1.05rem' }}>
                                            Pedido #{order.id}
                                        </span>
                                        <span style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            padding: '5px 10px',
                                            borderRadius: '999px',
                                            background: meta.bg,
                                            color: meta.color,
                                            fontSize: '0.78rem',
                                            fontWeight: 700
                                        }}>
                                            <StatusIcon size={14} />
                                            {meta.label}
                                        </span>
                                    </div>

                                    {/* Cliente y fecha */}
                                    <div style={{ fontSize: '0.88rem', color: '#d1d5db', marginBottom: '10px', lineHeight: 1.5 }}>
                                        <div><strong>Cliente:</strong> {order.cliente_nombre || 'Cliente Mostrador'}</div>
                                        {order.cliente_telefono && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#9ca3af' }}>
                                                <Phone size={13} /> {order.cliente_telefono}
                                            </div>
                                        )}
                                        {direccion && direccion !== 'No especificada' && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#9ca3af' }}>
                                                <MapPin size={13} /> {direccion}
                                            </div>
                                        )}
                                        <div style={{ color: '#9ca3af', fontSize: '0.8rem' }}>
                                            {new Date(order.fecha || order.created_at).toLocaleString('es-AR')} • {order.metodo_pago || 'Efectivo'}
                                        </div>
                                    </div>

                                    {/* Detalle de productos */}
                                    <div style={{
                                        background: 'rgba(0,0,0,0.28)',
                                        borderRadius: '10px',
                                        padding: '10px 12px',
                                        marginBottom: '10px',
                                        fontSize: '0.86rem',
                                        color: '#e5e7eb'
                                    }}>
                                        {items.length > 0 ? (
                                            items.map((item, idx) => (
                                                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                                                    <span>{item.cantidad || item.quantity || 1}x {item.nombre}</span>
                                                    <span style={{ color: '#9ca3af' }}>
                                                        ${(Number(item.precio || 0) * Number(item.cantidad || item.quantity || 1)).toLocaleString('es-AR')}
                                                    </span>
                                                </div>
                                            ))
                                        ) : (
                                            <span style={{ color: '#9ca3af' }}>Sin detalle de ítems</span>
                                        )}
                                        <div style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            borderTop: '1px solid rgba(255,255,255,0.1)',
                                            marginTop: '8px',
                                            paddingTop: '8px',
                                            fontWeight: 700,
                                            fontSize: '1rem',
                                            color: '#f5a623'
                                        }}>
                                            <span>Total</span>
                                            <span>${Number(order.total || 0).toLocaleString('es-AR')}</span>
                                        </div>
                                    </div>

                                    {order.notas && (
                                        <div style={{ fontSize: '0.8rem', color: '#fbbf24', background: 'rgba(251, 191, 36, 0.08)', padding: '8px 10px', borderRadius: '8px' }}>
                                            📝 {order.notas}
                                        </div>
                                    )}
                                </div>

                                {/* Botones de acción según estado */}
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', paddingTop: '6px' }}>
                                    {order.estado === 'pendiente' && (
                                        <>
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => updateOrderStatus(order, 'en_preparacion')}
                                                style={actionBtnStyle('#ea580c')}
                                            >
                                                🔥 A cocina
                                            </button>
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => updateOrderStatus(order, 'entregado')}
                                                style={actionBtnStyle('#16a34a')}
                                            >
                                                ✅ Entregado
                                            </button>
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => updateOrderStatus(order, 'cancelado', true)}
                                                style={actionBtnStyle('#4b5563')}
                                            >
                                                ❌ Cancelar
                                            </button>
                                        </>
                                    )}

                                    {order.estado === 'en_preparacion' && (
                                        <>
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => updateOrderStatus(order, 'en_camino')}
                                                style={actionBtnStyle('#0284c7')}
                                            >
                                                🛵 En camino / Listo
                                            </button>
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => updateOrderStatus(order, 'entregado')}
                                                style={actionBtnStyle('#16a34a')}
                                            >
                                                ✅ Entregado
                                            </button>
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => updateOrderStatus(order, 'cancelado', true)}
                                                style={actionBtnStyle('#4b5563')}
                                            >
                                                ❌ Cancelar
                                            </button>
                                        </>
                                    )}

                                    {order.estado === 'en_camino' && (
                                        <>
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => updateOrderStatus(order, 'entregado')}
                                                style={actionBtnStyle('#16a34a')}
                                            >
                                                ✅ Entregado (Cobrado)
                                            </button>
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => updateOrderStatus(order, 'no_entregado', true)}
                                                style={actionBtnStyle('#dc2626')}
                                            >
                                                ↩️ No entregado (Volvió)
                                            </button>
                                        </>
                                    )}

                                    {(order.estado === 'no_entregado' || order.estado === 'cancelado') && (
                                        <button
                                            type="button"
                                            disabled={isBusy}
                                            onClick={() => updateOrderStatus(order, 'pendiente')}
                                            style={actionBtnStyle('#374151')}
                                        >
                                            🔄 Volver a Pendiente
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

const actionBtnStyle = (bg) => ({
    flex: '1 1 auto',
    padding: '9px 12px',
    borderRadius: '10px',
    border: 'none',
    background: bg,
    color: '#fff',
    fontWeight: 700,
    fontSize: '0.82rem',
    cursor: 'pointer'
});

export default OrdersManager;
