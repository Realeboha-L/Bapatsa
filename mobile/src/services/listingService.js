
import { api } from "./api";

export async function getListings(params = {}) {
  const response = await api.get("/listings", { params });
  return response.data;
}

export async function getListingDetails(listingId) {
  const response = await api.get(`/listings/${listingId}`);
  return response.data.listing;
}

export async function getMyListings(token, params = {}) {
  const response = await api.get("/listings/my", {
    params,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}

export async function createListing(token, listingData) {
  const response = await api.post("/listings", listingData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}

export async function publishListing(token, listingId) {
  const response = await api.post(
    `/listings/${listingId}/publish`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
}

export async function archiveListing(token, listingId) {
  const response = await api.delete(`/listings/${listingId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}