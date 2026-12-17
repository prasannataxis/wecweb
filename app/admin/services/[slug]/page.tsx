import type { Metadata } from "next";
import AdminGate from "../../AdminGate";
import ServiceEditor from "../../ServiceEditor";
import { SERVICE_SLUGS } from "../../../services/services";

export const metadata: Metadata = {
  title: "Service | Site Settings",
  robots: { index: false, follow: false },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICE_SLUGS.map((slug) => ({ slug }));
}

export default function AdminServicePage({ params }: { params: { slug: string } }) {
  return (
    <main className="page-enter">
      <AdminGate>
        <ServiceEditor slug={params.slug} />
      </AdminGate>
    </main>
  );
}
