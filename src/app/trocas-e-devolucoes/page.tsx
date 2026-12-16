import { LegalPage } from "@/components/legal/LegalPage";
import { exchangesPolicy } from "@/lib/legal-content";

export const metadata = {
  title: exchangesPolicy.title,
  description: exchangesPolicy.description,
};

export default function ExchangesPage() {
  return (
    <LegalPage
      title={exchangesPolicy.title}
      description={exchangesPolicy.description}
      updatedAt={exchangesPolicy.updatedAt}
      sections={exchangesPolicy.sections}
      currentPath="/trocas-e-devolucoes"
    />
  );
}
