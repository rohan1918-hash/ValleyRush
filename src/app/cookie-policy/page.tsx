import { permanentRedirect } from "next/navigation";

export default function LegacyCookieRedirect() {
  permanentRedirect("/policies/cookie-policy");
}
