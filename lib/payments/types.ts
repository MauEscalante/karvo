export type PaymentMethod = "transfer" | "mercadopago";

export type OrderLine = { productId: string; name: string; colorName: string; qty: number; unitPrice: number };

export type Order = {
  id: string;
  lines: OrderLine[];
  email: string;
  payerName: string;
  subtotal: number;
  quantityDiscount: number;
  transferDiscount: number;
  shippingCost: number;
  total: number;
  payment: PaymentMethod;
};

export type PaymentResult = {
  /** Adónde mandar al cliente (Checkout Pro de Mercado Pago o la página de gracias). */
  redirectUrl: string;
  /** Datos para pagar por transferencia. */
  transfer?: { alias: string; cbu: string; holder: string; amount: number };
  mock?: boolean;
};

/** Interfaz común: agregar otro medio (Modo, Ualá, Getnet…) es sumar un provider. */
export interface PaymentProvider {
  id: PaymentMethod;
  createPayment(order: Order, baseUrl: string): Promise<PaymentResult>;
}
