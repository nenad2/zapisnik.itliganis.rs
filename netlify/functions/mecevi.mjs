import { getStore } from "@netlify/blobs";
import { handleMecevi } from "../lib/mecevi-handler.mjs";

export const config = { path: "/api/mecevi" };

export default async (req) => {
  const store = getStore({ name: "mecevi", consistency: "strong" });
  return handleMecevi(req, store, { adminPassword: process.env.ZAPISNIK_ADMIN_PASSWORD });
};
