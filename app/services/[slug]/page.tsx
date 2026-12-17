import type { Metadata } from "next";
import Footer from "../../components/Footer";
import ServiceDetail from "../ServiceDetail";
import { DEFAULT_SERVICES, SERVICE_SLUGS } from "../services";

export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICE_SLUGS.map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const s = DEFAULT_SERVICES.find((x) => x.slug === params.slug);
  return { title: `${s?.name ?? "Service"} | Wimbledon Executive Chauffeurs` };
}

export default function ServicePage({ params }: { params: { slug: string } }) {
  return (
    <main className="page-enter">
      <ServiceDetail slug={params.slug} />
      <Footer />
    </main>
  );
}
