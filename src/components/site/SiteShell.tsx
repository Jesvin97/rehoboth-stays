import { Header } from "./Header";
import { Footer } from "./Footer";

export function SiteShell({ children, overlayHeader = false }: { children: React.ReactNode; overlayHeader?: boolean }) {
  return (
    <>
      <Header overlay={overlayHeader} />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
