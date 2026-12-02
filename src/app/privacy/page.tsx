import { permanentRedirect } from "next/navigation";

export default function LegacyPrivacyRedirect() {
  permanentRedirect("/policies/privacy-policy");
}
