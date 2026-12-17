import type { Metadata } from "next";
import Footer from "../../components/Footer";
import EventDetail from "../EventDetail";
import { DEFAULT_EVENTS, EVENT_SLUGS } from "../events";

export const dynamicParams = false;

export function generateStaticParams() {
  return EVENT_SLUGS.map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const e = DEFAULT_EVENTS.find((x) => x.slug === params.slug);
  return { title: `${e?.name ?? "Event"} | Wimbledon Executive Chauffeurs` };
}

export default function EventPage({ params }: { params: { slug: string } }) {
  return (
    <main className="page-enter">
      <EventDetail slug={params.slug} />
      <Footer />
    </main>
  );
}
