import client from "./client";

export async function fetchOrders(params = {}) {
  const { data } = await client.get("/orders", { params });
  return data;
}

export async function fetchOrder(id) {
  const { data } = await client.get(`/orders/${id}`);
  return data;
}

export async function createOrder(body) {
  const { data } = await client.post("/orders", body);
  return data;
}

export async function updateOrder(id, body) {
  const { data } = await client.patch(`/orders/${id}`, body);
  return data;
}

export async function assignShipper(id, shipperId) {
  const { data } = await client.post(`/orders/${id}/assign`, { shipper_id: shipperId });
  return data;
}

export async function updateOrderStatus(id, status, note = null, location = null) {
  const { data } = await client.patch(`/orders/${id}/status`, { status, note, location });
  return data;
}

export async function fetchTracking(id) {
  const { data } = await client.get(`/orders/${id}/tracking`);
  return data;
}

export async function fetchAllowedStatuses(id) {
  const { data } = await client.get(`/orders/${id}/allowed-statuses`);
  return data;
}