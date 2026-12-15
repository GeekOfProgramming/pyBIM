/**
 * Audience-Specific Solutions — Data Foundation (Unpublished)
 *
 * Establishes the extensible schema, provisional audience taxonomy, section
 * registry, and fail-closed development preview gate for the future Solutions
 * page organizing Phase I specialist BIM engineering services.
 *
 * IMPORTANT:
 * - Provisional working route: /solutions (not yet publicly exposed).
 * - Initial approved audience dataset is intentionally empty ([]) until
 *   audience segmentation research and owner-approved copy are supplied.
 * - Phase II (pyBIM Cloud Connect, ~70% in development, conditional Q4 2027
 *   commercial target) and Phase III (Sovereign Enterprise Edge AI, future R&D,
 *   no announced release date) must NOT be presented as currently available
 *   solutions.
 */

export const SOLUTIONS_PUBLICATION_STATUS = Object.freeze({
  DRAFT: "draft",
  REVIEW: "review",
  PUBLISHED: "published",
});

export const SOLUTIONS_PROVISIONAL_ROUTE = "/solutions";

export const SOLUTIONS_PAGE_CONFIG = Object.freeze({
  provisionalRoute: SOLUTIONS_PROVISIONAL_ROUTE,
  status: SOLUTIONS_PUBLICATION_STATUS.DRAFT,
  indexable: false,
});

const ALLOWED_PREVIEW_ENVIRONMENTS = new Set(["development", "local"]);

/**
 * Fail-closed server-side development preview gate.
 * Returns true ONLY when:
 * 1. `NODE_ENV === "development"` (never in production/staging builds),
 * 2. `SOLUTIONS_DEV_PREVIEW === "true"`, and
 * 3. `ENVIRONMENT` (if set) is in `ALLOWED_PREVIEW_ENVIRONMENTS` (`development` | `local`).
 */
export function isSolutionsDevPreviewEnabled() {
  if (process.env.NODE_ENV !== "development") {
    return false;
  }
  if (process.env.SOLUTIONS_DEV_PREVIEW !== "true") {
    return false;
  }
  const envName = (process.env.ENVIRONMENT || "development").trim().toLowerCase();
  return ALLOWED_PREVIEW_ENVIRONMENTS.has(envName);
}

/**
 * Eight planned content sections (SOL-01 through SOL-08) with alternating
 * Design System background families (A / B / A / B / A / B / A / B).
 */
export const SOLUTIONS_SECTION_REGISTRY = Object.freeze([
  { code: "SOL-01", id: "solutions-hero", family: "A", titleKey: "solutions.sections.hero.title", descKey: "solutions.sections.hero.placeholder" },
  { code: "SOL-02", id: "solutions-target-audiences", family: "B", titleKey: "solutions.sections.target_audiences.title", descKey: "solutions.sections.target_audiences.placeholder" },
  { code: "SOL-03", id: "solutions-client-solutions", family: "A", titleKey: "solutions.sections.client_solutions.title", descKey: "solutions.sections.client_solutions.placeholder" },
  { code: "SOL-04", id: "solutions-collaboration-models", family: "B", titleKey: "solutions.sections.collaboration_models.title", descKey: "solutions.sections.collaboration_models.placeholder" },
  { code: "SOL-05", id: "solutions-liquid-team", family: "A", titleKey: "solutions.sections.liquid_team.title", descKey: "solutions.sections.liquid_team.placeholder" },
  { code: "SOL-06", id: "solutions-delivery-workflow", family: "B", titleKey: "solutions.sections.delivery_workflow.title", descKey: "solutions.sections.delivery_workflow.placeholder" },
  { code: "SOL-07", id: "solutions-deliverables", family: "A", titleKey: "solutions.sections.deliverables.title", descKey: "solutions.sections.deliverables.placeholder" },
  { code: "SOL-08", id: "solutions-final-cta", family: "B", titleKey: "solutions.sections.final_cta.title", descKey: "solutions.sections.final_cta.placeholder" },
]);

/**
 * Provisional working audience taxonomy (4 groups, 12 categories).
 * Remains provisional until each section receives owner approval.
 */
export const PROVISIONAL_AUDIENCE_GROUPS = Object.freeze([
  {
    id: "group-a",
    code: "GROUP A",
    icon: "DraftingCompass",
    provisional: true,
    titleKey: "solutions.taxonomy.groups.group_a",
    descriptionKey: "solutions.taxonomy.group_descriptions.group_a",
    categories: [
      { id: "a01-architecture-studios", code: "A01", labelKey: "solutions.taxonomy.categories.a01" },
      { id: "a02-structural-engineering", code: "A02", labelKey: "solutions.taxonomy.categories.a02" },
      { id: "a03-mep-hvac-engineering", code: "A03", labelKey: "solutions.taxonomy.categories.a03" },
      { id: "a04-civil-infrastructure", code: "A04", labelKey: "solutions.taxonomy.categories.a04" },
      { id: "a05-engineering-bim-consultancies", code: "A05", labelKey: "solutions.taxonomy.categories.a05" },
    ],
  },
  {
    id: "group-b",
    code: "GROUP B",
    icon: "HardHat",
    provisional: true,
    titleKey: "solutions.taxonomy.groups.group_b",
    descriptionKey: "solutions.taxonomy.group_descriptions.group_b",
    categories: [
      { id: "b01-general-contractors", code: "B01", labelKey: "solutions.taxonomy.categories.b01" },
      { id: "b02-specialist-contractors", code: "B02", labelKey: "solutions.taxonomy.categories.b02" },
    ],
  },
  {
    id: "group-c",
    code: "GROUP C",
    icon: "ShieldCheck",
    provisional: true,
    titleKey: "solutions.taxonomy.groups.group_c",
    descriptionKey: "solutions.taxonomy.group_descriptions.group_c",
    categories: [
      { id: "c01-inspection-collaudo", code: "C01", labelKey: "solutions.taxonomy.categories.c01" },
      { id: "c02-project-management", code: "C02", labelKey: "solutions.taxonomy.categories.c02" },
      { id: "c03-owners-asset-managers", code: "C03", labelKey: "solutions.taxonomy.categories.c03" },
    ],
  },
  {
    id: "group-d",
    code: "GROUP D",
    icon: "ScanLine",
    provisional: true,
    titleKey: "solutions.taxonomy.groups.group_d",
    descriptionKey: "solutions.taxonomy.group_descriptions.group_d",
    categories: [
      { id: "d01-surveying-reality-capture", code: "D01", labelKey: "solutions.taxonomy.categories.d01" },
      { id: "d02-product-manufacturers", code: "D02", labelKey: "solutions.taxonomy.categories.d02" },
    ],
  },
]);

/**
 * Structural schema definition for future owner-approved audience entries.
 * Each entry must default to status: SOLUTIONS_PUBLICATION_STATUS.DRAFT.
 */
export const AUDIENCE_ENTRY_TEMPLATE = Object.freeze({
  id: "",
  groupId: "",
  status: SOLUTIONS_PUBLICATION_STATUS.DRAFT,
  titleKey: "",
  descriptionKey: "",
  needsKeys: [],
  capabilitiesKeys: [],
  serviceRefs: [],
  workflowKeys: [],
  deliverableKeys: [],
  evidenceRefs: [],
  contactPathway: {
    href: "/contact",
    labelKey: "solutions.cta.contact",
  },
  sections: [],
});

/**
 * Approved audience dataset.
 * Intentionally empty until verified audience research is supplied.
 * @type {Array<typeof AUDIENCE_ENTRY_TEMPLATE>}
 */
export const AUDIENCE_SOLUTIONS = Object.freeze([]);

/**
 * Returns only explicitly published audience entries.
 * Returns an empty array while the dataset is unpublished.
 */
export function getPublishedAudienceSolutions() {
  return AUDIENCE_SOLUTIONS.filter(
    (entry) => entry && entry.status === SOLUTIONS_PUBLICATION_STATUS.PUBLISHED
  );
}
