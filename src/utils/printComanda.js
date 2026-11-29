// Utilidad de impresión térmica (58mm / 80mm) en color rojo + sonidos potentes configurables

const SOUND_PREF_KEY = 'lodeclau_admin_sound';

export const ADMIN_SOUND_OPTIONS = [
    { id: 'timbre', label: '🚨 Timbre Cocina (Potente)' },
    { id: 'alerta', label: '📢 Doble Alerta PedidosYa' },
    { id: 'campana', label: '🔔 Triple Campana Fuerte' },
    { id: 'melodia', label: '🎵 Melodía Llamativa' }
];

export function getSavedAdminSound() {
    try {
        return localStorage.getItem(SOUND_PREF_KEY) || 'timbre';
    } catch {
        return 'timbre';
    }
}

export function setSavedAdminSound(soundId) {
    try {
        localStorage.setItem(SOUND_PREF_KEY, soundId);
    } catch {
        // ignore
    }
}

function escapeHtml(text = '') {
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

export function getOrderItemsList(order) {
    if (Array.isArray(order?.detalles)) return order.detalles;
    if (Array.isArray(order?.detalles?.items)) return order.detalles.items;
    return [];
}

export function printComanda(order) {
    if (!order) return;

    const items = getOrderItemsList(order);
    const fecha = new Date(order.fecha || order.created_at || Date.now()).toLocaleString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    const tipoEntrega = order.detalles?.tipo_entrega === 'delivery' ? 'DELIVERY' : 'RETIRO EN LOCAL';
    const direccion = order.detalles?.direccion_envio || '';
    const metodoPago = String(order.metodo_pago || 'Efectivo').toUpperCase();
    const total = Number(order.total || 0).toLocaleString('es-AR');

    const itemsHtml = items.map((item) => {
        const qty = Number(item.cantidad ?? item.quantity ?? 1);
        const price = Number(item.precio ?? item.precio_unitario ?? 0);
        const subtotal = (qty * price).toLocaleString('es-AR');
        return `
            <div class="item-card">
                <div class="item-qty">${qty}x</div>
                <div class="item-name">${escapeHtml(String(item.nombre || '').toUpperCase())}</div>
            </div>
            <div class="item-sub">$${subtotal}</div>
        `;
    }).join('');

    const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Comanda #${order.id} - Lo de Clau</title>
  <style>
    @page {
      size: 58mm auto;
      margin: 2mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }
    body {
      font-family: Arial, Helvetica, sans-serif;
      width: 54mm;
      margin: 0 auto;
      padding: 4px 2px 22px;
      color: #c40000;
      background: #fff;
      font-size: 12px;
      line-height: 1.25;
    }
    .center { text-align: center; }
    .brand { font-size: 15px; font-weight: 900; letter-spacing: 1px; color: #c40000; }
    .order-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 2px solid #c40000;
      border-bottom: 2px solid #c40000;
      padding: 4px 2px;
      margin: 6px 0;
      font-weight: 900;
    }
    .order-num { font-size: 16px; color: #c40000; }
    .badge {
      font-size: 11px;
      font-weight: 900;
      background: #c40000;
      color: #fff;
      padding: 2px 6px;
      border-radius: 3px;
    }
    .section-title {
      font-size: 12px;
      font-weight: 900;
      letter-spacing: 1px;
      text-align: center;
      background: #c40000;
      color: #fff;
      padding: 4px;
      margin: 8px 0 6px;
    }
    .item-card {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      margin-top: 8px;
      padding-top: 6px;
      border-top: 1px dashed #c40000;
    }
    .item-card:first-of-type { border-top: none; margin-top: 2px; padding-top: 2px; }
    .item-qty {
      font-size: 20px;
      font-weight: 900;
      color: #fff;
      background: #c40000;
      padding: 2px 6px;
      border-radius: 4px;
      line-height: 1.1;
      flex-shrink: 0;
    }
    .item-name {
      font-size: 17px;
      font-weight: 900;
      color: #c40000;
      line-height: 1.15;
      word-break: break-word;
    }
    .item-sub {
      text-align: right;
      font-size: 11px;
      font-weight: 700;
      color: #c40000;
      margin-top: 2px;
    }
    .divider { border-top: 2px dashed #c40000; margin: 8px 0; }
    .info-line { margin: 2px 0; font-size: 11px; word-break: break-word; color: #c40000; }
    .total-row {
      display: flex;
      justify-content: space-between;
      font-size: 16px;
      font-weight: 900;
      margin-top: 6px;
      color: #c40000;
    }
    .notes {
      border: 2px solid #c40000;
      padding: 5px;
      margin-top: 8px;
      font-size: 13px;
      font-weight: 900;
      color: #c40000;
    }
    .footer { margin-top: 12px; font-size: 10px; text-align: center; color: #c40000; }
    @media screen {
      body { padding: 12px; border: 2px solid #c40000; margin-top: 12px; }
    }
  </style>
</head>
<body>
  <div class="center">
    <div class="brand">LO DE CLAU</div>
    <div style="font-size:10px;">${escapeHtml(fecha)}</div>
  </div>

  <div class="order-bar">
    <span class="order-num">COMANDA #${order.id}</span>
    <span class="badge">${escapeHtml(tipoEntrega)}</span>
  </div>

  <div class="section-title">★ ARTÍCULOS A PREPARAR ★</div>

  ${itemsHtml || '<div class="center">Sin detalle de ítems</div>'}

  ${order.notas ? `<div class="notes">NOTA: ${escapeHtml(order.notas)}</div>` : ''}

  <div class="divider"></div>

  <div class="total-row">
    <span>TOTAL</span>
    <span>$${total}</span>
  </div>

  <div class="divider"></div>

  <div class="info-line"><strong>Cliente:</strong> ${escapeHtml(order.cliente_nombre || 'Cliente')}</div>
  ${order.cliente_telefono ? `<div class="info-line"><strong>Tel:</strong> ${escapeHtml(order.cliente_telefono)}</div>` : ''}
  ${direccion && direccion !== 'No especificada' ? `<div class="info-line"><strong>Dir:</strong> ${escapeHtml(direccion)}</div>` : ''}
  <div class="info-line"><strong>Pago:</strong> ${escapeHtml(metodoPago)}</div>

  <div class="footer">
    --------------------------------<br/>
    ¡Gracias por elegir Lo de Clau!
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() {
        window.focus();
        window.print();
      }, 250);
    };
  </script>
</body>
</html>`;

    const printWin = window.open('', `comanda_${order.id}`, 'width=360,height=680');
    if (printWin) {
        printWin.document.open();
        printWin.document.write(html);
        printWin.document.close();
        return;
    }

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    iframe.contentDocument.open();
    iframe.contentDocument.write(html);
    iframe.contentDocument.close();
    setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(() => document.body.removeChild(iframe), 3000);
    }, 300);
}

// Sonidos potentes y nítidos para cocina/mostrador (Web Audio API)
export function playNewOrderSound(soundOverride = null) {
    try {
        const soundId = soundOverride || getSavedAdminSound();
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const now = ctx.currentTime;

        const playTone = (freq, start, duration, type = 'triangle', volume = 0.75) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.001, start);
            gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + duration);
        };

        if (soundId === 'timbre') {
            // Alarma potente de cocina: 4 pulsos fuertes bien audibles
            playTone(1046.5, now, 0.22, 'sawtooth', 0.65);
            playTone(1318.5, now + 0.24, 0.22, 'sawtooth', 0.65);
            playTone(1046.5, now + 0.50, 0.22, 'sawtooth', 0.65);
            playTone(1568.0, now + 0.74, 0.45, 'sawtooth', 0.7);
        } else if (soundId === 'alerta') {
            // Doble pitido agudo estilo app de delivery
            playTone(1480, now, 0.18, 'square', 0.55);
            playTone(1480, now + 0.22, 0.18, 'square', 0.55);
            playTone(1760, now + 0.50, 0.35, 'square', 0.6);
        } else if (soundId === 'melodia') {
            // Arpegio llamativo fuerte
            playTone(659.25, now, 0.18, 'triangle', 0.8);
            playTone(880, now + 0.16, 0.18, 'triangle', 0.8);
            playTone(1174.66, now + 0.32, 0.18, 'triangle', 0.8);
            playTone(1567.98, now + 0.48, 0.45, 'triangle', 0.85);
        } else {
            // Triple campana fuerte
            playTone(987.77, now, 0.28, 'sine', 0.85);
            playTone(1318.5, now + 0.22, 0.28, 'sine', 0.85);
            playTone(1567.98, now + 0.44, 0.5, 'sine', 0.85);
        }

        if (navigator.vibrate) {
            navigator.vibrate([250, 120, 250, 120, 350]);
        }
    } catch {
        // Ignorar si el navegador bloquea audio sin interacción previa
    }
}

// Notificación agradable para la app del cliente cuando el local responde o acepta
export function playCustomerNotificationSound() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const now = ctx.currentTime;

        const playTone = (freq, start, duration) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.001, start);
            gain.gain.exponentialRampToValueAtTime(0.45, start + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + duration);
        };

        playTone(784, now, 0.2);
        playTone(1046.5, now + 0.18, 0.35);

        if (navigator.vibrate) {
            navigator.vibrate([180, 100, 180]);
        }
    } catch {
        // ignore
    }
}
