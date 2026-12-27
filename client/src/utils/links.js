export const tel = (n) => `tel:${n}`;
export const whatsapp = (n, msg) => `https://wa.me/${n}?text=${encodeURIComponent(msg)}`;
export const directions = (lat, lng) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
