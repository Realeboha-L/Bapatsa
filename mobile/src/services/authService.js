import { api } from "./api";

export async function registerAccount(accountData) {
  const response = await api.post("/auth/register", accountData);
  return response.data;
}

export async function loginAccount(identifier, password) {
  const response = await api.post("/auth/login", {
    identifier,
    password,
  });

  return response.data;
}

export async function getCurrentAccount(token) {
  const response = await api.get("/auth/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data.account;
}