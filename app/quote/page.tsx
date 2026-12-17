import type { Metadata } from "next";
import { Suspense } from "react";
import Footer from "../components/Footer";
import QuoteForm from "./QuoteForm";

export const metadata: Metadata = { title: "Get Quote | Wimbledon Executive Chauffeurs" };

export default function QuotePage() {
  return (
    <main className="page-enter">
      <Suspense fallback={<section className="bg-luxury-dark min-h-screen" />}>
        <QuoteForm />
      </Suspense>
      <Footer />
    </main>
  );
}
