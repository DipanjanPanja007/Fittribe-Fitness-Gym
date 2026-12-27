import useContent from '../hooks/useContent.js';
import useSeo from '../hooks/useSeo.js';
import OfferBar from '../components/layout/OfferBar.jsx';
import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import Hero from '../features/site/Hero.jsx';
import About from '../features/site/About.jsx';
import Plans from '../features/site/Plans.jsx';
import Trainers from '../features/site/Trainers.jsx';
import Timetable from '../features/site/Timetable.jsx';
import Reviews from '../features/site/Reviews.jsx';
import Gallery from '../features/site/Gallery.jsx';
import Calculator from '../features/site/Calculator.jsx';
import Visit from '../features/site/Visit.jsx';
import Faq from '../features/site/Faq.jsx';
import Barbell from '../components/ui/Barbell.jsx';
import Band from '../components/ui/Band.jsx';
import DebugBadge from '../components/ui/DebugBadge.jsx';
import OfferPopup from '../features/site/OfferPopup.jsx';
export default function Home() {
  const [c, err] = useContent();
  useSeo(c); // tab title, description and Google data follow the content
  if (err) return <p className="wrap pad">Could not load the site. Please refresh.</p>;
  if (!c) return <div className="boot" aria-busy="true" />;
  // The data-source badge is hidden when all is well. It shows if the address has ?debug, and automatically (in red) while
  // developing if the page is showing the SAMPLE data instead of the live file. Visitors on the live site never see it.
  const debug = location.search.includes('debug') || (import.meta.env.DEV && c._source?.sample);
  return (
    <>
      <OfferBar offer={c.offer} contact={c.contact} brand={c.brand} />
      <Navbar brand={c.brand} contact={c.contact} hasGallery={!!c.gallery?.length} schedule={c.schedule} tz={c.timezone} />
      <main>
        <Hero brand={c.brand} contact={c.contact} rating={c.rating} />
        <Band words={[c.brand.tagline, ...(c.facilities || []).map((x) => x.name), c.brand.name]} />
        <About about={c.about} facilities={c.facilities} />
        <Plans plans={c.plans} note={c.plansNote} contact={c.contact} brand={c.brand} />
        <Trainers items={c.trainers} />
        <Timetable items={c.timetable} />
        <Reviews rating={c.rating} reviews={c.reviews} />
        <Gallery images={c.gallery} />
        <Band flip words={[...(c.brand.badges || '').split(','), ...(c.plans || []).map((p) => p.name), c.brand.name]} />
        <Calculator />
        <Visit contact={c.contact} schedule={c.schedule} tz={c.timezone} />
        <Faq items={c.faqs} />
      </main>
      <Barbell />
      <Footer brand={c.brand} contact={c.contact} social={c.social} />
      <OfferPopup offers={c.offers} contact={c.contact} brand={c.brand} tz={c.timezone} />
      {debug && <DebugBadge content={c} />}
    </>
  );
}
