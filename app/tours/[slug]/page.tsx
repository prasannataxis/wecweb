import type { Metadata } from "next";
import Footer from "../../components/Footer";
import TourDetail from "../TourDetail";
import { DEFAULT_TOURS, TOUR_SLUGS } from "../tours";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOUR_SLUGS.map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const t = DEFAULT_TOURS.find((x) => x.slug === params.slug);
  return { title: `${t?.name ?? "Tour"} | Wimbledon Executive Chauffeurs` };
}

export default function TourPage({ params }: { params: { slug: string } }) {
  return (
    <main className="page-enter">
      <TourDetail slug={params.slug} />
      <Footer />
    </main>
  );
}
