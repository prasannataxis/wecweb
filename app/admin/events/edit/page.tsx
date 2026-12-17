import type { Metadata } from "next";
import { Suspense } from "react";
import AdminGate from "../../AdminGate";
import EventEditorLoader from "./EventEditorLoader";

export const metadata: Metadata = {
  title: "Event | Site Settings",
  robots: { index: false, follow: false },
};

export default function AdminEventPage() {
  return (
    <main className="page-enter">
      <AdminGate>
        <Suspense fallback={null}>
          <EventEditorLoader />
        </Suspense>
      </AdminGate>
    </main>
  );
}
