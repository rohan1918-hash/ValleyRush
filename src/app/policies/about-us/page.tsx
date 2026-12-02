import { permanentRedirect } from "next/navigation";

export default function LegacyPolicyAboutRedirect() {
  permanentRedirect("/about");
}
