/**
 * Audience-Specific Solutions — Data Foundation (Unpublished)
 *
 * Establishes the extensible schema and publication-gating helpers for a
 * future dedicated pyBIM page organizing Phase I specialist BIM engineering
 * services around verified target audiences.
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

/**
 * Structural schema definition for future owner-approved audience entries.
 * Each entry must default to status: SOLUTIONS_PUBLICATION_STATUS.DRAFT.
 */
export const AUDIENCE_ENTRY_TEMPLATE = Object.freeze({
  id: "",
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
