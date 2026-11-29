import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Clock, Flame, Truck, CheckCircle2, XCircle, Send, ArrowLeft, RefreshCw, MessageSquare, Bell } from 'lucide-react';
import { playCustomerNotificationSound } from '../utils/printComanda';
import {
    getNotificationPermission,
    requestPhoneNotifications,
    sendPhoneNotification
} from '../utils/notifications';

const STEPS = [
    { key: 'pendiente', label: 'Recibido', desc: 'Esperando confirmación del local...', icon: Clock },
    { key: 'en_preparacion', label: 'En cocina', desc: '¡Pedido aceptado! Estamos preparando tu comida.', icon: Flame },
    { key: 'en_camino', label: 'En camino / Listo', desc: 'Tu pedido ya salió o está listo para retirar.', icon: Truck },
    { key: 'entregado', label: 'Entregado', desc: '¡Gracias por elegir Lo de Clau!', icon: CheckCircle2 }
];

const OrderTrackingPage = () => {
    const { id } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [replyText, setReplyText] = useState('');
    const [sendingReply, setSendingReply] = useState(false);
    const [liveAlert, setLiveAlert] = useState(null);
    const [notifPermission, setNotifPermission] = useState(getNotificationPermission());
    const prevStateRef = useRef({ initialized: false, estado: null, localMsgCount: 0 });

    const handleEnableNotifications = async () => {
        const res = await requestPhoneNotifications();
        setNotifPermission(res);
        if (res === 'granted') {
            playCustomerNotificationSound();
            sendPhoneNotification(
                '🍕 Lo de Clau — Avisos activados',
                `Te vamos a avisar en tu celular apenas aceptemos o actualicemos tu Pedido #${id}.`,
                { tag: `lodeclau-order-${id}`, url: `/pedido/${id}` }
            );
        }
    };

    const fetchOrder = async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const res = await fetch(`/api/order?id=${encodeURIComponent(id)}`);
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Pedido no encontrado');
            const fetched = data.order;
            const localMsgs = (Array.isArray(fetched?.detalles?.mensajes) ? fetched.detalles.mensajes : [])
                .filter((m) => m.de === 'local').length;

            if (prevStateRef.current.initialized) {
                const allLocalMsgs = (Array.isArray(fetched?.detalles?.mensajes) ? fetched.detalles.mensajes : [])
                    .filter((m) => m.de === 'local');

                if (localMsgs > prevStateRef.current.localMsgCount) {
                    const lastMsg = allLocalMsgs[allLocalMsgs.length - 1]?.texto || 'Tenés un nuevo aviso sobre tu pedido.';
                    playCustomerNotificationSound();
                    setLiveAlert(`💬 Lo de Clau: "${lastMsg}"`);
                    sendPhoneNotification(
                        `💬 Mensaje de Lo de Clau (Pedido #${fetched.id})`,
                        lastMsg,
                        { tag: `lodeclau-msg-${fetched.id}`, url: `/pedido/${fetched.id}` }
                    );
                } else if (fetched.estado !== prevStateRef.current.estado) {
                    playCustomerNotificationSound();
                    const statusLabels = {
                        en_preparacion: '🔥 ¡Pedido aceptado! Ya estamos preparando tu comida.',
                        en_camino: '🛵 ¡Tu pedido está en camino o listo para retirar!',
                        entregado: '✅ ¡Pedido entregado! Que lo disfrutes.',
                        cancelado: '❌ Tu pedido fue cancelado.',
                        no_entregado: '↩️ No se pudo entregar tu pedido.'
                    };
                    const msg = statusLabels[fetched.estado] || '🔔 El estado de tu pedido se actualizó.';
                    setLiveAlert(msg);
                    sendPhoneNotification(
                        `🍕 Lo de Clau — Pedido #${fetched.id}`,
                        msg,
                        { tag: `lodeclau-status-${fetched.id}`, url: `/pedido/${fetched.id}` }
                    );
                }
            }

            prevStateRef.current = {
                initialized: true,
                estado: fetched.estado,
                localMsgCount: localMsgs
            };

            setOrder(fetched);
            setError(null);
        } catch (err) {
            setError(err.message);
        } finally {
            if (!silent) setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrder(false);
        // Actualización automática cada 5 segundos
        const timer = setInterval(() => fetchOrder(true), 5000);
        return () => clearInterval(timer);
    }, [id]);

    const handleSendReply = async (e) => {
        e.preventDefault();
        if (!replyText.trim() || sendingReply) return;
        setSendingReply(true);
        try {
            const res = await fetch('/api/order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: Number(id), mensaje: replyText.trim() })
            });
            const data = await res.json();
            if (res.ok && data.order) {
                setOrder(data.order);
                setReplyText('');
            }
        } catch (err) {
            console.error('Error enviando respuesta:', err);
        } finally {
            setSendingReply(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-[70vh] flex items-center justify-center text-gray-300">
                Cargando seguimiento de tu pedido...
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 text-white">
                <XCircle size={48} className="text-red-400 mb-3" />
                <h2 className="text-2xl font-bold mb-2">No encontramos ese pedido</h2>
                <p className="text-gray-400 mb-6">{error}</p>
                <Link to="/" className="px-6 py-3 rounded-full bg-[#e44d26] text-white font-bold">
                    Volver al Menú
                </Link>
            </div>
        );
    }

    const estadoActual = order.estado === 'completada' ? 'entregado' : order.estado;
    const isCancelled = estadoActual === 'cancelado' || estadoActual === 'no_entregado';
    const currentStepIdx = STEPS.findIndex((s) => s.key === estadoActual);
    const items = Array.isArray(order.detalles?.items) ? order.detalles.items : [];
    const mensajes = Array.isArray(order.detalles?.mensajes) ? order.detalles.mensajes : [];
    const activeStepInfo = STEPS[currentStepIdx] || STEPS[0];

    return (
        <div className="max-w-2xl mx-auto px-4 py-8 pb-24 text-white">
            <div className="flex items-center justify-between mb-6">
                <Link to="/" className="inline-flex items-center gap-2 text-gray-300 hover:text-white text-sm font-semibold">
                    <ArrowLeft size={18} /> Volver al menú
                </Link>
                <button
                    type="button"
                    onClick={() => fetchOrder(true)}
                    className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white bg-white/5 border border-white/10 px-3 py-1.5 rounded-full cursor-pointer"
                >
                    <RefreshCw size={13} /> En vivo
                </button>
            </div>

            {/* Botón para activar notificaciones del teléfono si aún no dio permiso */}
            {notifPermission === 'default' && !isCancelled && estadoActual !== 'entregado' && (
                <div className="mb-5 p-4 rounded-2xl bg-[#f5a623]/15 border border-[#f5a623]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-sm text-amber-100">
                        <strong className="block text-white">🔔 Activá las notificaciones en tu celular</strong>
                        <span className="text-xs text-amber-200/90">
                            Así te suena el teléfono cuando aceptemos tu pedido o si necesitamos avisarte algo.
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={handleEnableNotifications}
                        className="px-4 py-2.5 rounded-xl bg-[#f5a623] hover:bg-[#e59410] text-[#111] font-extrabold text-xs uppercase tracking-wider border-0 cursor-pointer flex-shrink-0"
                    >
                        Activar avisos
                    </button>
                </div>
            )}

            {/* Banner de notificación en vivo cuando el local responde o cambia estado */}
            {liveAlert && (
                <div className="mb-5 p-4 rounded-2xl bg-[#e44d26] text-white font-bold text-sm flex items-center justify-between gap-3 shadow-xl">
                    <div className="flex items-center gap-2">
                        <Bell size={18} className="flex-shrink-0" />
                        <span>{liveAlert}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => setLiveAlert(null)}
                        className="text-white/80 hover:text-white text-xs font-bold bg-black/20 px-2.5 py-1 rounded-full border-0 cursor-pointer"
                    >
                        OK
                    </button>
                </div>
            )}

            {/* Tarjeta de Estado Principal */}
            <div className="bg-[#19191b] border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl mb-6">
                <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="text-xs uppercase tracking-widest text-[#f5a623] font-bold">
                        Seguimiento en vivo
                    </span>
                    <span className="text-sm font-extrabold bg-white/10 px-3 py-1 rounded-full">
                        Pedido #{order.id}
                    </span>
                </div>

                {isCancelled ? (
                    <div className="bg-red-500/15 border border-red-500/40 rounded-2xl p-5 text-center">
                        <XCircle size={40} className="text-red-400 mx-auto mb-2" />
                        <h1 className="text-2xl font-bold text-white mb-1">
                            {estadoActual === 'no_entregado' ? 'No se pudo entregar' : 'Pedido cancelado'}
                        </h1>
                        {order.notas && <p className="text-red-200 text-sm m-0">{order.notas}</p>}
                    </div>
                ) : (
                    <>
                        <h1
                            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                            className="text-3xl md:text-4xl font-bold text-white mb-2"
                        >
                            {activeStepInfo.label}
                        </h1>
                        <p className="text-gray-300 text-sm md:text-base mb-6">{activeStepInfo.desc}</p>

                        {/* Barra de progreso */}
                        <div className="grid grid-cols-4 gap-2">
                            {STEPS.map((step, idx) => {
                                const Icon = step.icon;
                                const done = idx <= currentStepIdx;
                                return (
                                    <div key={step.key} className="flex flex-col items-center text-center gap-1.5">
                                        <div
                                            className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all ${
                                                done
                                                    ? 'bg-[#e44d26] border-[#e44d26] text-white shadow-lg shadow-[#e44d26]/30'
                                                    : 'bg-white/5 border-white/15 text-gray-500'
                                            }`}
                                        >
                                            <Icon size={18} />
                                        </div>
                                        <span className={`text-[11px] font-semibold ${done ? 'text-white' : 'text-gray-500'}`}>
                                            {step.label}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>

            {/* Avisos / Chat directo con el local (ej: sin stock de pizza de ananá) */}
            {(mensajes.length > 0 || !isCancelled) && (
                <div className={`rounded-3xl p-5 md:p-6 mb-6 border ${
                    mensajes.length > 0
                        ? 'bg-amber-500/10 border-amber-500/40'
                        : 'bg-[#19191b] border-white/10'
                }`}>
                    <h2 className="text-base font-bold text-white flex items-center gap-2 mb-3">
                        <MessageSquare size={18} className="text-[#f5a623]" />
                        Mensajes con Lo de Clau
                    </h2>

                    {mensajes.length === 0 ? (
                        <p className="text-xs text-gray-400 m-0">
                            Si el local necesita avisarte algo sobre tu pedido (ej: falta un gusto), va a aparecer acá al instante.
                        </p>
                    ) : (
                        <div className="space-y-2.5 mb-4">
                            {mensajes.map((msg, idx) => {
                                const isLocal = msg.de === 'local';
                                return (
                                    <div
                                        key={idx}
                                        className={`p-3 rounded-2xl text-sm ${
                                            isLocal
                                                ? 'bg-[#e44d26]/20 border border-[#e44d26]/40 text-white'
                                                : 'bg-white/10 text-gray-100 ml-6'
                                        }`}
                                    >
                                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#f5a623] mb-0.5">
                                            {isLocal ? '🍕 Lo de Clau' : '👤 Vos'}
                                        </div>
                                        <div>{msg.texto}</div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {mensajes.length > 0 && !isCancelled && estadoActual !== 'entregado' && (
                        <form onSubmit={handleSendReply} className="flex gap-2 mt-3">
                            <input
                                type="text"
                                placeholder="Escribí tu respuesta (ej: Cambiala por Especial)..."
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                className="flex-1 px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-white text-sm"
                            />
                            <button
                                type="submit"
                                disabled={sendingReply || !replyText.trim()}
                                className="px-4 py-2.5 rounded-xl bg-[#e44d26] hover:bg-[#cf3f1a] text-white font-bold text-sm inline-flex items-center gap-1.5 border-0 cursor-pointer disabled:opacity-50"
                            >
                                <Send size={15} /> Enviar
                            </button>
                        </form>
                    )}
                </div>
            )}

            {/* Resumen del pedido */}
            <div className="bg-[#19191b] border border-white/10 rounded-3xl p-6">
                <h2 className="text-base font-bold text-white mb-4">Detalle de tu Pedido</h2>
                <div className="space-y-2 text-sm mb-4">
                    {items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-gray-200">
                            <span>{item.cantidad || item.quantity || 1}x {item.nombre}</span>
                            <span className="font-semibold">
                                ${(Number(item.precio || 0) * Number(item.cantidad || item.quantity || 1)).toLocaleString('es-AR')}
                            </span>
                        </div>
                    ))}
                </div>
                <div className="flex justify-between items-center border-t border-white/10 pt-3 text-lg font-extrabold text-[#f5a623]">
                    <span>Total ({order.metodo_pago || 'Efectivo'})</span>
                    <span>${Number(order.total || 0).toLocaleString('es-AR')}</span>
                </div>
                <div className="mt-4 pt-3 border-t border-white/10 text-xs text-gray-400 space-y-1">
                    <div><strong>Cliente:</strong> {order.cliente_nombre}</div>
                    <div><strong>Entrega:</strong> {order.detalles?.direccion_envio || 'Retiro en local'}</div>
                </div>
            </div>
        </div>
    );
};

export default OrderTrackingPage;
