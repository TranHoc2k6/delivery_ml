import client from "./client";

export async function fetchShippers(params = {}) {
  const { data } = await client.get("/shippers", { params });
  return data;
}