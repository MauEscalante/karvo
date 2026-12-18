import { Landmark } from "lucide-react";
import { AMEX_PATH, MERCADOPAGO_PATH, VISA_PATH } from "./payment-icon-paths";

/**
 * Logo de cada medio de pago, para mostrar dentro de un chip de ~48×32.
 * Devuelve null si no hay logo (se muestra el nombre como texto).
 */
export function paymentIcon(name: string): React.ReactNode | null {
  switch (name) {
    case "Visa":
      return (
        <svg viewBox="0 6.5 24 11" className="h-3.5 w-auto" aria-hidden>
          <path d={VISA_PATH} fill="#1A1F71" />
        </svg>
      );
    case "Mastercard":
      return (
        <svg viewBox="0 0 24 15" className="h-5 w-auto" aria-hidden>
          <circle cx="7.5" cy="7.5" r="7.5" fill="#EB001B" />
          <circle cx="16.5" cy="7.5" r="7.5" fill="#F79E1B" />
          <path d="M12 2.6a7.48 7.48 0 0 1 0 9.8 7.48 7.48 0 0 1 0-9.8z" fill="#FF5F00" />
        </svg>
      );
    case "Mercado Pago":
      return (
        <svg viewBox="0 3.5 24 17" className="h-5 w-auto" aria-hidden>
          <path d={MERCADOPAGO_PATH} fill="#00B1EA" />
        </svg>
      );
    case "American Express":
      return (
        <svg viewBox="0 0 24 24" className="h-6 w-auto rounded-[3px]" aria-hidden>
          <path d={AMEX_PATH} fill="#2E77BC" />
        </svg>
      );
    case "Naranja X":
      return (
        <span className="text-[11px] leading-none font-extrabold tracking-tight text-[#FE5000]" aria-hidden>
          Naranja<span className="text-black">X</span>
        </span>
      );
    case "Rapipago":
      return (
        <span className="text-[11px] leading-none font-extrabold text-[#E30613] italic" aria-hidden>
          Rapipago
        </span>
      );
    case "Pago Fácil":
      return (
        <span className="rounded-sm bg-[#0055A5] px-1 py-0.5 text-[10px] leading-none font-extrabold text-[#FFD100]" aria-hidden>
          PagoFácil
        </span>
      );
    case "Transferencia":
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-black" aria-hidden>
          <Landmark className="size-4 text-accent-ink" />
          Transferencia
        </span>
      );
    default:
      return null;
  }
}
