/**
 * Order model (SCAFFOLD).
 *   Order { id, customerId, subtotal, shipping, total, status,
 *           paymentMethod, paymentStatus, createdAt }
 *   OrderItem { id, orderId, productId, size, color, qty, price }
 *   OrderStatusHistory { id, orderId, status, note, createdAt }
 *   Address { id, orderId, country, city, area, address, building, instructions }
 *   Shipment { id, orderId, provider, trackingNumber, estimatedDelivery, status }
 */
module.exports = {
  statusFlow: ['placed','confirmed','preparing','shipped','transit','out','delivered'],
  terminalStatuses: ['cancelled','returned','refunded']
};
