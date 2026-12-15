"use client";

import { getPublishedAudienceSolutions } from "@/lib/data/solutionsData";
import SolutionsHero from "@/components/sections/solutions-hero";
import SolutionsTargetAudiences from "@/components/sections/solutions-target-audiences";
import SolutionsClientSolutions from "@/components/sections/solutions-client-solutions";
import SolutionsCollaborationModels from "@/components/sections/solutions-collaboration-models";
import SolutionsLiquidTeam from "@/components/sections/solutions-liquid-team";
import SolutionsDeliveryWorkflow from "@/components/sections/solutions-delivery-workflow";
import SolutionsDeliverables from "@/components/sections/solutions-deliverables";
import SolutionsFinalCta from "@/components/sections/solutions-final-cta";

/**
 * SolutionsPageLayout shell (SOL-01 through SOL-08).
 * Alternates Family A (bg-brand-base) and Family B (bg-brand-surface).
 * Mounted only on the development-gated preview route until owner approval.
 */
export default function SolutionsPageLayout({ audiences = getPublishedAudienceSolutions() }) {
  return (
    <div className="w-full bg-brand-base">
      <SolutionsHero />
      <SolutionsTargetAudiences />
      <SolutionsClientSolutions audiences={audiences} />
      <SolutionsCollaborationModels />
      <SolutionsLiquidTeam />
      <SolutionsDeliveryWorkflow />
      <SolutionsDeliverables />
      <SolutionsFinalCta />
    </div>
  );
}
