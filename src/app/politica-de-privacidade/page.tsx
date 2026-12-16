import { LegalPage } from "@/components/legal/LegalPage";
import { privacyPolicy } from "@/lib/legal-content";

export const metadata = {
  title: privacyPolicy.title,
  description: privacyPolicy.description,
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title={privacyPolicy.title}
      description={privacyPolicy.description}
      updatedAt={privacyPolicy.updatedAt}
      sections={privacyPolicy.sections}
      currentPath="/politica-de-privacidade"
    />
  );
}
