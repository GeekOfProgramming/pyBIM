import { notFound } from "next/navigation";
import SolutionsPageLayout from "@/components/pages/solutions-page-layout";
import { isSolutionsDevPreviewEnabled } from "@/lib/data/solutionsData";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  if (!isSolutionsDevPreviewEnabled()) {
    return {
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const resolvedParams = await params;
  const locale = resolvedParams?.locale || "en";
  const titles = {
    en: "Solutions (Dev Preview)",
    it: "Soluzioni (Anteprima Dev)",
    de: "Lösungen (Dev-Vorschau)",
  };

  return {
    title: titles[locale] || titles.en,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default function SolutionsPage() {
  if (!isSolutionsDevPreviewEnabled()) {
    notFound();
  }

  return <SolutionsPageLayout />;
}
