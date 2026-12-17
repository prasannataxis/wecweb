import type { Metadata } from "next";
import Tours from "../components/Tours";
import Footer from "../components/Footer";

export const metadata: Metadata = { title: "Tours | Wimbledon Executive Chauffeurs" };

export default function ToursPage() {
  return (
    <main className="page-enter">
      <Tours />
      <Footer />
    </main>
  );
}
