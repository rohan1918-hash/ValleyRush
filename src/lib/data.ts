import "server-only";
import { connection } from "next/server";
import {
  findCategoryBySlug,
  findProductBySlug,
  getSiteSettings,
  listCategories,
  listProducts,
  searchCatalog,
  type ProductFilterOptions,
} from "./db/repositories";

export async function fetchSiteSettings() {
  await connection();
  return getSiteSettings();
}

export async function fetchCategories() {
  await connection();
  return listCategories();
}

export async function fetchCategoryBySlug(slug: string) {
  await connection();
  return findCategoryBySlug(slug);
}

export async function fetchProducts(filters: ProductFilterOptions = {}) {
  await connection();
  return listProducts(filters);
}

export async function fetchProductBySlug(slug: string) {
  await connection();
  return findProductBySlug(slug);
}

export async function fetchSearchResults(query: string) {
  await connection();
  return searchCatalog(query);
}
