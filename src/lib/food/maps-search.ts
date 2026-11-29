/**
 * Google Maps search term for a dish: a shorter term from data/maps-search-terms.json when one is set
 * (full regional names such as "Ba khía muối Rạch Gốc" return few results), otherwise the Vietnamese name.
 * A broader term is a discovery aid only — imported venues still need evidence of this exact dish.
 */
import searchTerms from "../../../data/maps-search-terms.json";

const TERMS: Record<string, string> = searchTerms.terms;

export function mapsSearchTerm(dish: { id: string; nameVi: string }): string {
  const t = TERMS[dish.id]?.trim();
  return t ? t : dish.nameVi;
}
