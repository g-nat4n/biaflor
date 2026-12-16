export {};

type CardTokenData = {
  cardNumber: string;
  cardholderName: string;
  cardExpirationMonth: string;
  cardExpirationYear: string;
  securityCode: string;
  identificationType: string;
  identificationNumber: string;
};

type InstallmentOption = {
  installments: number;
  recommended_message?: string;
  issuer?: { id?: string | number };
};

type PaymentMethodInfo = {
  id?: string;
  name?: string;
};

declare global {
  interface Window {
    MercadoPago?: new (
      publicKey: string,
      options?: { locale?: string },
    ) => {
      createCardToken: (data: CardTokenData) => Promise<{ id: string }>;
      getPaymentMethods: (data: {
        bin: string;
      }) => Promise<{ results?: PaymentMethodInfo[] }>;
      getInstallments: (data: {
        amount: string;
        bin: string;
        paymentTypeId?: string;
      }) => Promise<
        Array<{
          payer_costs?: InstallmentOption[];
          issuer?: { id?: string | number };
        }>
      >;
    };
  }
}
