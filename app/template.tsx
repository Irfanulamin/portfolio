import { PageIn } from "@/components/page-in";

/** A template mounts again on every route, so the new page can fade in. Header and footer stay in the layout. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <PageIn />
    </>
  );
}
