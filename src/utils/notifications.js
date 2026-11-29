// Helper de Notificaciones Nativas del Teléfono (Web Notifications API + Service Worker)

export function isNotificationSupported() {
    return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission() {
    if (!isNotificationSupported()) return 'unsupported';
    return Notification.permission; // 'default' | 'granted' | 'denied'
}

export async function requestPhoneNotifications() {
    if (!isNotificationSupported()) return 'unsupported';
    if (Notification.permission === 'granted') return 'granted';
    try {
        const result = await Notification.requestPermission();
        return result;
    } catch {
        return 'denied';
    }
}

export async function sendPhoneNotification(title, body, { tag = 'lodeclau-order', url = '/' } = {}) {
    if (!isNotificationSupported() || Notification.permission !== 'granted') {
        return false;
    }

    const options = {
        body,
        icon: '/img/logo-removebg-preview.png',
        badge: '/img/logo-removebg-preview.png',
        vibrate: [250, 120, 250, 120, 250],
        tag,
        renotify: true,
        requireInteraction: false,
        data: { url }
    };

    try {
        // Preferir Service Worker (obligatorio en Android Chrome para mostrar notificación del sistema)
        if ('serviceWorker' in navigator) {
            const reg = await navigator.serviceWorker.ready;
            if (reg && typeof reg.showNotification === 'function') {
                await reg.showNotification(title, options);
                return true;
            }
        }
    } catch {
        // Fallback a Notification directa
    }

    try {
        new Notification(title, options);
        return true;
    } catch {
        return false;
    }
}
