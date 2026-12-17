
import { api } from "./api";

export async function getCategories() {
  const response = await api.get("/categories");
  return response.data;
}

export async function getDistricts() {
  const response = await api.get("/districts");
  return response.data;
}
