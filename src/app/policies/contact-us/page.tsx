import { permanentRedirect } from "next/navigation";

export default function LegacyPolicyContactRedirect() {
  permanentRedirect("/contact");
}
