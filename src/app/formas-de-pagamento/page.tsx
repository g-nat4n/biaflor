import { LegalPage } from "@/components/legal/LegalPage";
import { paymentMethodsInfo } from "@/lib/legal-content";

export const metadata = {
  title: paymentMethodsInfo.title,
  description: paymentMethodsInfo.description,
};

export default function PaymentMethodsPage() {
  return (
    <LegalPage
      title={paymentMethodsInfo.title}
      description={paymentMethodsInfo.description}
      updatedAt={paymentMethodsInfo.updatedAt}
      sections={paymentMethodsInfo.sections}
      currentPath="/formas-de-pagamento"
    />
  );
}
