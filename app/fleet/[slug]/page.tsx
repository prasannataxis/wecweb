import type { Metadata } from "next";
import Footer from "../../components/Footer";
import VehicleDetail from "../VehicleDetail";
import { DEFAULT_VEHICLES, SLUGS } from "../vehicles";

export const dynamicParams = false;

export function generateStaticParams() {
  return SLUGS.map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const v = DEFAULT_VEHICLES.find((x) => x.slug === params.slug);
  return { title: `${v?.name ?? "Vehicle"} | Wimbledon Executive Chauffeurs` };
}

export default function VehiclePage({ params }: { params: { slug: string } }) {
  return (
    <main className="page-enter">
      <VehicleDetail slug={params.slug} />
      <Footer />
    </main>
  );
}
