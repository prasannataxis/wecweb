import type { Metadata } from "next";
import AdminGate from "../../AdminGate";
import VehicleEditor from "../../VehicleEditor";
import { SLUGS } from "../../../fleet/vehicles";

export const metadata: Metadata = {
  title: "Vehicle | Site Settings",
  robots: { index: false, follow: false },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return SLUGS.map((slug) => ({ slug }));
}

export default function AdminVehiclePage({ params }: { params: { slug: string } }) {
  return (
    <main className="page-enter">
      <AdminGate>
        <VehicleEditor slug={params.slug} />
      </AdminGate>
    </main>
  );
}
