import { LegalPage } from "@/components/legal/LegalPage";
import { termsOfUse } from "@/lib/legal-content";

export const metadata = {
  title: termsOfUse.title,
  description: termsOfUse.description,
};

export default function TermsOfUsePage() {
  return (
    <LegalPage
      title={termsOfUse.title}
      description={termsOfUse.description}
      updatedAt={termsOfUse.updatedAt}
      sections={termsOfUse.sections}
      currentPath="/termos-de-uso"
    />
  );
}
