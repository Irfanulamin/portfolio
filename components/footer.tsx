import { footer } from "@/content";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer>
      <small style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <Logo height={20} />
        {footer.left}
      </small>
      <small>{footer.right}</small>
    </footer>
  );
}
