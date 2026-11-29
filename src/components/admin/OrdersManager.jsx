import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../context/ToastContext';
import {
    printComanda,
    playNewOrderSound,
    getOrderItemsList,
    ADMIN_SOUND_OPTIONS,
    getSavedAdminSound,
    setSavedAdminSound
} from '../../utils/printComanda';
import { requestPhoneNotifications, sendPhoneNotification } from '../../utils/notifications';
import {
    RefreshCw, Clock, Flame, Truck, CheckCircle2, XCircle, RotateCcw,
    Phone, MapPin, Printer, MessageSquare, Volume2, VolumeX, Send
} from 'lucide-react';

const STATUS_META = {
    pendiente: {
        label: 'NUEVO — Pendiente',
        color: '#f59e0b',
        bg: 'rgba(245, 158, 11, 0.18)',
        border: 'rgba(245, 158, 11, 0.6)',
        icon: Clock
    },
    en_preparacion: {
        label: 'En cocina',
        color: '#fb923c',
        bg: 'rgba(251, 146, 60, 0.16)',
        border: 'rgba(251, 146, 60, 0.45)',
        icon: Flame
    },
    en_camino: {
        label: 'En camino / Listo',
        color: '#38bdf8',
        bg: 'rgba(56, 189, 248, 0.16)',
        border: 'rgba(56, 189, 248, 0.45)',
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
    const [filter, setFilter] = useState('activos');
    const [updatingId, setUpdatingId] = useState(null);
    const [soundEnabled, setSoundEnabled] = useState(true);
    const [selectedSound, setSelectedSound] = useState(getSavedAdminSound());
    const [openMessageId, setOpenMessageId] = useState(null);
    const [messageText, setMessageText] = useState('');
    const knownIdsRef = useRef(new Set());
    const initializedRef = useRef(false);
    const toast = useToast();

    const fetchOrders = async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const { data, error } = await supabase
                .from('ventas')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(100);

            if (error) throw error;
            const list = data || [];

            if (initializedRef.current) {
                const newPending = list.filter(
                    (o) => o.estado === 'pendiente' && !knownIdsRef.current.has(o.id)
                );
                if (newPending.length > 0) {
                    if (soundEnabled) playNewOrderSound();
                    toast.success(`🔔 ¡Nuevo pedido recibido! (#${newPending[0].id})`);
                    sendPhoneNotification(
                        `🔔 ¡Nuevo Pedido #${newPending[0].id}!`,
                        `${newPending[0].cliente_nombre || 'Cliente'} — Total $${Number(newPending[0].total || 0).toLocaleString('es-AR')}`,
                        { tag: `lodeclau-admin-${newPending[0].id}`, url: '/pos' }
                    );
                }
            }

            knownIdsRef.current = new Set(list.map((o) => o.id));
            initializedRef.current = true;
            setOrders(list);
        } catch (err) {
            console.error('Error cargando pedidos:', err);
            if (!silent) toast.error('No se pudieron cargar los pedidos');
        } finally {
            if (!silent) setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders(false);
        const timer = setInterval(() => fetchOrders(true), 5000);
        return () => clearInterval(timer);
    }, [soundEnabled]);

    const updateOrderStatus = async (order, newStatus, { askReason = false, shouldPrint = false } = {}) => {
        let updatedNotes = order.notas || '';

        if (askReason) {
            const motivo = window.prompt(
                newStatus === 'no_entregado'
                    ? '¿Por qué no se pudo entregar? (ej: No atendió el timbre)'
                    : '¿Motivo de la cancelación? (opcional)',
                ''
            );
            if (motivo === null) return;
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

            const updatedOrder = { ...order, estado: newStatus, notas: updatedNotes };
            setOrders((prev) => prev.map((o) => (o.id === order.id ? updatedOrder : o)));

            if (shouldPrint) {
                printComanda(updatedOrder);
            }

            if (newStatus === 'entregado') {
                toast.success(`Pedido #${order.id} Entregado. Ya suma en Finanzas.`);
            } else if (newStatus === 'en_preparacion') {
                toast.success(`Pedido #${order.id} aceptado en cocina${shouldPrint ? ' e imprimiendo comanda' : ''}.`);
            } else if (newStatus === 'no_entregado' || newStatus === 'cancelado') {
                toast.warning(`Pedido #${order.id} cancelado/devuelto. No suma en Finanzas.`);
            } else {
                toast.success(`Pedido #${order.id} actualizado.`);
            }
        } catch (err) {
            console.error('Error actualizando estado:', err);
            toast.error('Error al actualizar el estado del pedido');
        } finally {
            setUpdatingId(null);
        }
    };

    const handleSendMessageToCustomer = async (order) => {
        const texto = messageText.trim();
        if (!texto) return;

        setUpdatingId(order.id);
        try {
            const currentDetalles = order.detalles && typeof order.detalles === 'object'
                ? order.detalles
                : { items: getOrderItemsList(order) };

            const mensajes = Array.isArray(currentDetalles.mensajes) ? [...currentDetalles.mensajes] : [];
            mensajes.push({
                de: 'local',
                texto,
                fecha: new Date().toISOString()
            });

            const updatedDetalles = { ...currentDetalles, mensajes };

            const { error } = await supabase
                .from('ventas')
                .update({ detalles: updatedDetalles })
                .eq('id', order.id);

            if (error) throw error;

            setOrders((prev) =>
                prev.map((o) => (o.id === order.id ? { ...o, detalles: updatedDetalles } : o))
            );
            setMessageText('');
            setOpenMessageId(null);
            toast.success(`💬 Aviso enviado al cliente del Pedido #${order.id}`);
        } catch (err) {
            console.error('Error enviando aviso:', err);
            toast.error('No se pudo enviar el aviso');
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

    return (
        <div style={{ padding: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
                <div>
                    <h2 style={{ margin: 0, color: '#fff', fontSize: '1.6rem' }}>🔔 Monitor de Comandas</h2>
                    <p style={{ margin: '4px 0 0', color: '#9ca3af', fontSize: '0.88rem' }}>
                        Actualización automática cada 5s • Aceptá e imprimí o avisale al cliente en 1 toque.
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <select
                        value={selectedSound}
                        onChange={(e) => {
                            const val = e.target.value;
                            setSelectedSound(val);
                            setSavedAdminSound(val);
                            playNewOrderSound(val);
                        }}
                        title="Elegir sonido de alerta para pedidos nuevos"
                        style={{
                            padding: '8px 10px',
                            borderRadius: '10px',
                            background: '#1e1e22',
                            border: '1px solid rgba(255,255,255,0.16)',
                            color: '#fff',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            cursor: 'pointer'
                        }}
                    >
                        {ADMIN_SOUND_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>{opt.label}</option>
                        ))}
                    </select>
                    <button
                        type="button"
                        onClick={() => {
                            const next = !soundEnabled;
                            setSoundEnabled(next);
                            if (next) {
                                playNewOrderSound(selectedSound);
                                requestPhoneNotifications().catch(() => {});
                            }
                        }}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '9px 14px',
                            borderRadius: '10px',
                            background: soundEnabled ? 'rgba(74, 222, 128, 0.16)' : 'rgba(255,255,255,0.06)',
                            border: soundEnabled ? '1px solid rgba(74, 222, 128, 0.4)' : '1px solid rgba(255,255,255,0.14)',
                            color: soundEnabled ? '#4ade80' : '#9ca3af',
                            cursor: 'pointer',
                            fontWeight: 700,
                            fontSize: '0.84rem'
                        }}
                    >
                        {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                        {soundEnabled ? 'Sonido ON' : 'Sonido OFF'}
                    </button>
                    <button
                        type="button"
                        onClick={() => fetchOrders(false)}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '9px 14px',
                            borderRadius: '10px',
                            background: 'rgba(255,255,255,0.08)',
                            border: '1px solid rgba(255,255,255,0.15)',
                            color: '#fff',
                            cursor: 'pointer',
                            fontWeight: 600,
                            fontSize: '0.84rem'
                        }}
                    >
                        <RefreshCw size={15} /> Actualizar
                    </button>
                </div>
            </div>

            {/* Filtros por estado */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
                {[
                    { id: 'activos', label: `Activos (${activeCount})` },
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
                                padding: '8px 15px',
                                borderRadius: '999px',
                                border: isSelected ? '1px solid #e44d26' : '1px solid rgba(255,255,255,0.12)',
                                background: isSelected ? '#e44d26' : 'rgba(255,255,255,0.05)',
                                color: '#fff',
                                fontWeight: 600,
                                fontSize: '0.85rem',
                                cursor: 'pointer'
                            }}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '40px', color: '#9ca3af' }}>Cargando comandas...</div>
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
                            ? '🎉 Sin pedidos pendientes. Cuando entre uno nuevo va a aparecer acá y sonar la campanita.'
                            : 'No hay pedidos en esta vista.'}
                    </p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))', gap: '16px' }}>
                    {filteredOrders.map((order) => {
                        const meta = STATUS_META[order.estado] || STATUS_META.pendiente;
                        const StatusIcon = meta.icon;
                        const items = getOrderItemsList(order);
                        const mensajes = Array.isArray(order.detalles?.mensajes) ? order.detalles.mensajes : [];
                        const isBusy = updatingId === order.id;
                        const direccion = order.detalles?.direccion_envio;
                        const tipoEntrega = order.detalles?.tipo_entrega === 'delivery' ? '🛵 DELIVERY' : '🏪 RETIRO';

                        return (
                            <div
                                key={order.id}
                                style={{
                                    background: order.estado === 'pendiente' ? 'rgba(245, 158, 11, 0.06)' : 'rgba(255,255,255,0.04)',
                                    border: `1.5px solid ${meta.border}`,
                                    borderRadius: '18px',
                                    padding: '18px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'space-between',
                                    gap: '12px'
                                }}
                            >
                                <div>
                                    {/* Cabecera */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                                        <div>
                                            <span style={{ fontWeight: 800, color: '#fff', fontSize: '1.15rem' }}>
                                                Comanda #{order.id}
                                            </span>
                                            <span style={{ marginLeft: '8px', fontSize: '0.75rem', fontWeight: 700, color: '#f5a623' }}>
                                                {tipoEntrega}
                                            </span>
                                        </div>
                                        <span style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '5px',
                                            padding: '4px 10px',
                                            borderRadius: '999px',
                                            background: meta.bg,
                                            color: meta.color,
                                            fontSize: '0.75rem',
                                            fontWeight: 700
                                        }}>
                                            <StatusIcon size={13} />
                                            {meta.label}
                                        </span>
                                    </div>

                                    {/* Cliente */}
                                    <div style={{ fontSize: '0.86rem', color: '#d1d5db', marginBottom: '10px', lineHeight: 1.5 }}>
                                        <div><strong>Cliente:</strong> {order.cliente_nombre || 'Cliente'}</div>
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
                                        <div style={{ color: '#9ca3af', fontSize: '0.78rem' }}>
                                            {new Date(order.fecha || order.created_at).toLocaleString('es-AR')} • {order.metodo_pago || 'Efectivo'}
                                        </div>
                                    </div>

                                    {/* Ítems de la comanda */}
                                    <div style={{
                                        background: 'rgba(0,0,0,0.32)',
                                        borderRadius: '12px',
                                        padding: '10px 12px',
                                        marginBottom: '10px',
                                        fontSize: '0.9rem',
                                        color: '#f3f4f6'
                                    }}>
                                        {items.map((item, idx) => (
                                            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0' }}>
                                                <span><strong>{item.cantidad || item.quantity || 1}x</strong> {item.nombre}</span>
                                                <span style={{ color: '#9ca3af' }}>
                                                    ${(Number(item.precio || 0) * Number(item.cantidad || item.quantity || 1)).toLocaleString('es-AR')}
                                                </span>
                                            </div>
                                        ))}
                                        <div style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            borderTop: '1px solid rgba(255,255,255,0.1)',
                                            marginTop: '8px',
                                            paddingTop: '8px',
                                            fontWeight: 800,
                                            fontSize: '1.05rem',
                                            color: '#f5a623'
                                        }}>
                                            <span>Total</span>
                                            <span>${Number(order.total || 0).toLocaleString('es-AR')}</span>
                                        </div>
                                    </div>

                                    {order.notas && (
                                        <div style={{ fontSize: '0.8rem', color: '#fbbf24', background: 'rgba(251, 191, 36, 0.08)', padding: '8px 10px', borderRadius: '8px', marginBottom: '8px' }}>
                                            📝 {order.notas}
                                        </div>
                                    )}

                                    {/* Hilo de mensajes Local <-> Cliente */}
                                    {mensajes.length > 0 && (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '8px' }}>
                                            {mensajes.map((m, idx) => (
                                                <div
                                                    key={idx}
                                                    style={{
                                                        fontSize: '0.8rem',
                                                        padding: '7px 10px',
                                                        borderRadius: '10px',
                                                        background: m.de === 'cliente' ? 'rgba(56, 189, 248, 0.18)' : 'rgba(255,255,255,0.06)',
                                                        border: m.de === 'cliente' ? '1px solid rgba(56, 189, 248, 0.45)' : '1px solid rgba(255,255,255,0.08)',
                                                        color: '#fff'
                                                    }}
                                                >
                                                    <strong>{m.de === 'cliente' ? '👤 Cliente respondió:' : '🍕 Vos avisaste:'}</strong> {m.texto}
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Caja inline para avisar al cliente */}
                                    {openMessageId === order.id && (
                                        <div style={{
                                            background: 'rgba(0,0,0,0.4)',
                                            border: '1px solid rgba(245, 166, 35, 0.4)',
                                            borderRadius: '12px',
                                            padding: '10px',
                                            marginTop: '8px'
                                        }}>
                                            <div style={{ fontSize: '0.78rem', color: '#f5a623', fontWeight: 700, marginBottom: '6px' }}>
                                                Avisar al cliente (le aparece al instante en su pantalla):
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setMessageText('Hola! Ya no nos quedó uno de los gustos que pediste, ¿querés cambiarlo por otro?')}
                                                style={{
                                                    fontSize: '0.72rem',
                                                    padding: '4px 8px',
                                                    borderRadius: '999px',
                                                    background: 'rgba(255,255,255,0.08)',
                                                    border: '1px solid rgba(255,255,255,0.15)',
                                                    color: '#d1d5db',
                                                    marginBottom: '8px',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                ⚡ Plantilla: "Ya no nos quedó un gusto..."
                                            </button>
                                            <div style={{ display: 'flex', gap: '6px' }}>
                                                <input
                                                    type="text"
                                                    placeholder="Ej: No quedó Pizza de Ananá, ¿la cambiamos?"
                                                    value={messageText}
                                                    onChange={(e) => setMessageText(e.target.value)}
                                                    style={{
                                                        flex: 1,
                                                        padding: '8px 10px',
                                                        borderRadius: '8px',
                                                        border: '1px solid rgba(255,255,255,0.18)',
                                                        background: '#1c1c1e',
                                                        color: '#fff',
                                                        fontSize: '0.82rem'
                                                    }}
                                                />
                                                <button
                                                    type="button"
                                                    disabled={isBusy || !messageText.trim()}
                                                    onClick={() => handleSendMessageToCustomer(order)}
                                                    style={{ ...actionBtnStyle('#e44d26'), flex: '0 0 auto', padding: '8px 12px' }}
                                                >
                                                    <Send size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Botones de acción */}
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', paddingTop: '4px' }}>
                                    {order.estado === 'pendiente' && (
                                        <>
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => updateOrderStatus(order, 'en_preparacion', { shouldPrint: true })}
                                                style={actionBtnStyle('#e44d26')}
                                            >
                                                <Printer size={15} /> Aceptar e Imprimir
                                            </button>
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => {
                                                    setOpenMessageId(openMessageId === order.id ? null : order.id);
                                                    setMessageText('');
                                                }}
                                                style={actionBtnStyle('#b45309')}
                                            >
                                                <MessageSquare size={15} /> Avisar
                                            </button>
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => updateOrderStatus(order, 'cancelado', { askReason: true })}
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
                                                onClick={() => printComanda(order)}
                                                style={actionBtnStyle('#374151')}
                                                title="Reimprimir comanda"
                                            >
                                                <Printer size={15} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setOpenMessageId(openMessageId === order.id ? null : order.id);
                                                    setMessageText('');
                                                }}
                                                style={actionBtnStyle('#b45309')}
                                                title="Avisar al cliente"
                                            >
                                                <MessageSquare size={15} />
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
                                                onClick={() => updateOrderStatus(order, 'no_entregado', { askReason: true })}
                                                style={actionBtnStyle('#dc2626')}
                                            >
                                                ↩️ Volvió
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => printComanda(order)}
                                                style={actionBtnStyle('#374151')}
                                                title="Reimprimir comanda"
                                            >
                                                <Printer size={15} />
                                            </button>
                                        </>
                                    )}

                                    {(order.estado === 'entregado' || order.estado === 'completada') && (
                                        <button
                                            type="button"
                                            onClick={() => printComanda(order)}
                                            style={actionBtnStyle('#374151')}
                                        >
                                            <Printer size={15} /> Reimprimir Ticket
                                        </button>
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
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    padding: '10px 12px',
    borderRadius: '10px',
    border: 'none',
    background: bg,
    color: '#fff',
    fontWeight: 700,
    fontSize: '0.82rem',
    cursor: 'pointer'
});

export default OrdersManager;
