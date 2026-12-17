import WhyChooseUs from "../components/WhyChooseUs";
import Testimonials from "../components/Testimonials";
import LicenceNote from "../components/LicenceNote";
import Footer from "../components/Footer";

export default function AboutPage() {
  return (
    <main className="page-enter">
      <WhyChooseUs />
      <Testimonials />
      <div className="bg-luxury-dark px-4 py-8 text-center"><LicenceNote /></div>
      <Footer />
    </main>
  );
}
