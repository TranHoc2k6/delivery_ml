import client from "./client";

export async function fetchCustomers(params = {}) {
  const { data } = await client.get("/customers", { params });
  return data;
}

export async function createCustomer(body) {
  const { data } = await client.post("/customers", body);
  return data;
}