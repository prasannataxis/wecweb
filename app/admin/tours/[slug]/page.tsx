import type { Metadata } from "next";
import AdminGate from "../../AdminGate";
import TourEditor from "../../TourEditor";
import { TOUR_SLUGS } from "../../../tours/tours";

export const metadata: Metadata = {
  title: "Tour | Site Settings",
  robots: { index: false, follow: false },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return TOUR_SLUGS.map((slug) => ({ slug }));
}

export default function AdminTourPage({ params }: { params: { slug: string } }) {
  return (
    <main className="page-enter">
      <AdminGate>
        <TourEditor slug={params.slug} />
      </AdminGate>
    </main>
  );
}
