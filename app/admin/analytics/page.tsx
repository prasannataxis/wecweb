import type { Metadata } from "next";
import AdminGate from "../AdminGate";
import AnalyticsView from "./AnalyticsView";

export const metadata: Metadata = {
  title: "Analytics | Wimbledon Executive Chauffeurs",
  robots: { index: false, follow: false },
};

export default function AnalyticsPage() {
  return (
    <main className="page-enter">
      <AdminGate>
        <AnalyticsView />
      </AdminGate>
    </main>
  );
}
