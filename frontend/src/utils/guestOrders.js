const GUEST_ORDERS_KEY = 'kadoma_guest_orders';

export function getGuestOrderData() {
  try {
    const raw = localStorage.getItem(GUEST_ORDERS_KEY);
    if (!raw) return { orderIds: [], phone: '' };
    const data = JSON.parse(raw);
    return {
      orderIds: Array.isArray(data.orderIds) ? data.orderIds : [],
      phone: data.phone || '',
    };
  } catch {
    return { orderIds: [], phone: '' };
  }
}

export function saveGuestOrder(orderId, phone) {
  const data = getGuestOrderData();
  const id = parseInt(orderId, 10);
  if (id && !data.orderIds.includes(id)) {
    data.orderIds.unshift(id);
  }
  if (phone?.trim()) {
    data.phone = phone.trim();
  }
  localStorage.setItem(GUEST_ORDERS_KEY, JSON.stringify(data));
}

export function getGuestOrderIdsParam() {
  const { orderIds } = getGuestOrderData();
  return orderIds.length ? orderIds.join(',') : '';
}

export async function fetchGuestOrders(api) {
  const { orderIds, phone } = getGuestOrderData();
  const params = new URLSearchParams();
  if (orderIds.length) params.set('ids', orderIds.join(','));
  if (phone) params.set('phone', phone);

  if (!orderIds.length && !phone) {
    return [];
  }

  const res = await api.get(`/orders/track/guest?${params.toString()}`);
  return res.data.orders || [];
}
