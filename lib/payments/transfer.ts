import { config } from "@/data/config";
import type { PaymentProvider } from "./types";

export const transferProvider: PaymentProvider = {
  id: "transfer",
  async createPayment(order, baseUrl) {
    return {
      redirectUrl: `${baseUrl}/checkout/gracias?pedido=${order.id}`,
      transfer: { ...config.bankTransfer, amount: order.total },
    };
  },
};
