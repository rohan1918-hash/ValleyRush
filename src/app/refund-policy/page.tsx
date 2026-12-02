import { permanentRedirect } from "next/navigation";

export default function LegacyRefundRedirect() {
  permanentRedirect("/policies/refund-policy");
}
