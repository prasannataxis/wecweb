import type { Metadata } from "next";
import { Suspense } from "react";
import Footer from "../../components/Footer";
import ViewEvent from "./ViewEvent";

export const metadata: Metadata = { title: "Event | Wimbledon Executive Chauffeurs" };

// Events added in admin have no pre-built page, so they open here as /events/view?e=<slug>
export default function ViewEventPage() {
  return (
    <main className="page-enter">
      <Suspense fallback={null}>
        <ViewEvent />
      </Suspense>
      <Footer />
    </main>
  );
}
