import { permanentRedirect } from "next/navigation";

export default function LegacyTermsRedirect() {
  permanentRedirect("/policies/terms-of-use");
}
