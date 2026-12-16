import { LegalPage } from "@/components/legal/LegalPage";
import { sizeGuide } from "@/lib/legal-content";

export const metadata = {
  title: sizeGuide.title,
  description: sizeGuide.description,
};

export default function SizeGuidePage() {
  return (
    <LegalPage
      title={sizeGuide.title}
      description={sizeGuide.description}
      updatedAt={sizeGuide.updatedAt}
      sections={sizeGuide.sections}
      currentPath="/guia-de-tamanhos"
    />
  );
}
