import { Checkout } from '@/components/compra/Checkout';

export const metadata = { title: 'Finalizar compra', robots: { index: false } };

/** O visitante pode ver o checkout. A identificação acontece antes de avançar para pagamento. */
export default function PaginaCheckout() {
  return <Checkout />;
}
