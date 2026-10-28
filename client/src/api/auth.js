import client from "./client";

export async function login(email, password) {
  const { data } = await client.post("/auth/login/json", { email, password });
  return data;
}

export async function getMe() {
  const { data } = await client.get("/auth/me");
  return data;
}