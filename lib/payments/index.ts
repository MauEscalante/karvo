import { mercadoPagoProvider } from "./mercadopago";
import { transferProvider } from "./transfer";
import type { PaymentMethod, PaymentProvider } from "./types";

export const paymentProviders: Record<PaymentMethod, PaymentProvider> = {
  transfer: transferProvider,
  mercadopago: mercadoPagoProvider,
};

export * from "./types";
