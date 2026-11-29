// Utilidad de impresión térmica (58mm / 80mm) para comandas de cocina y mostrador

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
            <div class="item-row">
                <div class="item-main"><strong>${qty}x</strong> ${escapeHtml(item.nombre)}</div>
                <div class="item-price">$${subtotal}</div>
            </div>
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
    }
    body {
      font-family: 'Courier New', Courier, monospace;
      width: 54mm;
      margin: 0 auto;
      padding: 4px 2px 18px;
      color: #000;
      background: #fff;
      font-size: 12px;
      line-height: 1.3;
    }
    .center { text-align: center; }
    .bold { font-weight: 700; }
    .brand { font-size: 16px; font-weight: 900; letter-spacing: 1px; margin-bottom: 2px; }
    .order-num { font-size: 18px; font-weight: 900; border: 2px solid #000; padding: 4px; margin: 6px 0; }
    .badge { font-size: 13px; font-weight: 900; background: #000; color: #fff; padding: 3px 6px; display: inline-block; margin: 4px 0; }
    .divider { border-top: 1px dashed #000; margin: 8px 0; }
    .info-line { margin: 2px 0; word-break: break-word; }
    .item-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 6px; margin: 5px 0; font-size: 13px; }
    .item-main { flex: 1; }
    .item-price { white-space: nowrap; font-weight: 700; }
    .total-row { display: flex; justify-content: space-between; font-size: 16px; font-weight: 900; margin-top: 6px; }
    .notes { border: 1px solid #000; padding: 4px; margin-top: 6px; font-size: 11px; }
    .footer { margin-top: 12px; font-size: 10px; text-align: center; }
    @media screen {
      body { padding: 12px; border: 1px solid #ccc; margin-top: 12px; }
    }
  </style>
</head>
<body>
  <div class="center">
    <div class="brand">LO DE CLAU</div>
    <div>COMANDA DE COCINA</div>
    <div class="order-num">PEDIDO #${order.id}</div>
    <div class="badge">${escapeHtml(tipoEntrega)}</div>
    <div style="font-size:11px; margin-top:4px;">${escapeHtml(fecha)}</div>
  </div>

  <div class="divider"></div>

  <div class="info-line"><strong>Cliente:</strong> ${escapeHtml(order.cliente_nombre || 'Cliente')}</div>
  ${order.cliente_telefono ? `<div class="info-line"><strong>Tel:</strong> ${escapeHtml(order.cliente_telefono)}</div>` : ''}
  ${direccion && direccion !== 'No especificada' ? `<div class="info-line"><strong>Dir:</strong> ${escapeHtml(direccion)}</div>` : ''}
  <div class="info-line"><strong>Pago:</strong> ${escapeHtml(metodoPago)}</div>

  <div class="divider"></div>

  ${itemsHtml || '<div class="center">Sin detalle de ítems</div>'}

  <div class="divider"></div>

  <div class="total-row">
    <span>TOTAL</span>
    <span>$${total}</span>
  </div>

  ${order.notas ? `<div class="notes"><strong>NOTAS:</strong> ${escapeHtml(order.notas)}</div>` : ''}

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

    const printWin = window.open('', `comanda_${order.id}`, 'width=360,height=640');
    if (printWin) {
        printWin.document.open();
        printWin.document.write(html);
        printWin.document.close();
        return;
    }

    // Fallback si el navegador bloqueó el popup: imprimir vía iframe oculto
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

// Sonido de campanita suave con Web Audio API (sin archivos MP3 externos)
export function playNewOrderSound() {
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
            gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + duration);
        };

        // Doble campanita agradable (ding-dong)
        playTone(880, now, 0.25);
        playTone(1174.66, now + 0.22, 0.4);
    } catch {
        // Ignorar si el navegador requiere interacción previa
    }
}
