import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BedDouble, Bath, Heart, MapPin, Plane, Users, SlidersHorizontal, X, GitCompareArrows } from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import type { Flight } from '@/types';
import { supabase } from '@/lib/supabase';

type HomeImage = { public_url: string; sort_order: number };
type HomeListing = {
  id: string; title: string; description: string; city: string; country: string; address: string;
  property_type: string; currency: string; nightly_rate: number; bedrooms: number; bathrooms: number;
  max_guests: number; amenities: string[]; host_type: 'individual' | 'professional';
  host_display_name: string; contact_email: string; available: boolean; images?: HomeImage[];
  created_at: string;
};
const money = (currency: string, amount: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency: currency || 'USD', maximumFractionDigits: 0 }).format(amount);
const flightDestination = (flight: Flight | null) => flight ? (flight.destination.city && flight.destination.city !== 'Destination unavailable' ? flight.destination.city : flight.destination.code) : '';

export function HomesScreen({ session, selectedFlight, onOpenAccount }: { session: Session | null; selectedFlight: Flight | null; onOpenAccount: () => void }) {
  const [homes, setHomes] = useState<HomeListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [destination, setDestination] = useState(() => flightDestination(selectedFlight));
  const [guests, setGuests] = useState('2');
  const [maxPrice, setMaxPrice] = useState('');
  const [selected, setSelected] = useState<HomeListing | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [compare, setCompare] = useState<string[]>([]);

  useEffect(() => { if (selectedFlight) setDestination(flightDestination(selectedFlight)); }, [selectedFlight?.id]);
  useEffect(() => {
    try { setSaved(JSON.parse(localStorage.getItem('songa-saved-homes') || '[]')); } catch { setSaved([]); }
  }, []);
  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!supabase) { setError('Accommodation discovery is not connected yet.'); setLoading(false); return; }
      setLoading(true); setError('');
      const { data, error: queryError } = await supabase.from('songa_homes')
        .select('*, images:songa_home_images(public_url,sort_order)')
        .eq('status', 'published').eq('available', true).order('created_at', { ascending: false });
      if (!active) return;
      if (queryError) setError('We could not load stays right now. Please try again shortly.');
      else setHomes((data || []) as HomeListing[]);
      setLoading(false);
    };
    void load();
    return () => { active = false; };
  }, []);

  const results = useMemo(() => homes.filter(home => {
    const place = `${home.city} ${home.country} ${home.address}`.toLowerCase();
    const matchesPlace = !destination.trim() || place.includes(destination.trim().toLowerCase());
    const matchesGuests = home.max_guests >= Number(guests || 1);
    const matchesPrice = !maxPrice || home.nightly_rate <= Number(maxPrice);
    return matchesPlace && matchesGuests && matchesPrice;
  }), [homes, destination, guests, maxPrice]);

  const toggleSaved = (id: string) => {
    const next = saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id];
    setSaved(next); localStorage.setItem('songa-saved-homes', JSON.stringify(next));
  };
  const toggleCompare = (id: string) => setCompare(current => current.includes(id) ? current.filter(x => x !== id) : current.length >= 3 ? current : [...current, id]);
  const matchingFlight = selectedFlight ? `Your ${selectedFlight.flightNumber} journey arrives at ${selectedFlight.destination.code}. These stays are matched against your destination context where location details are available.` : '';

  return <section className="v38-page v38-homes">
    <div className="v38-homes-hero">
      <div className="v38-hero-orbit" aria-hidden="true"><span/><span/><span/></div>
      <div className="v38-eyebrow"><span className="v38-live-dot"/> SONGA HOMES · STAY INTELLIGENCE</div>
      <h1>Arrive somewhere<br/><em>you’ll love.</em></h1>
      <p>Discover considered stays that fit the way you travel — connected to the journey, not separate from it.</p>
      <div className="v38-search-panel">
        <label><MapPin size={17}/><span>Destination</span><input value={destination} onChange={e => setDestination(e.target.value)} placeholder="City, airport or neighbourhood"/></label>
        <label><Users size={17}/><span>Guests</span><select value={guests} onChange={e => setGuests(e.target.value)}><option value="1">1 guest</option><option value="2">2 guests</option><option value="3">3 guests</option><option value="4">4 guests</option><option value="5">5 guests</option><option value="6">6+ guests</option></select></label>
        <label><SlidersHorizontal size={17}/><span>Max / night</span><input type="number" min="0" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} placeholder="Any budget"/></label>
        <button type="button" onClick={() => { setDestination(''); setGuests('2'); setMaxPrice(''); }}>Reset</button>
      </div>
      {matchingFlight && <div className="v38-flight-context"><Plane size={17}/><span>{matchingFlight}</span></div>}
    </div>
    <div className="v38-section-head"><div><span className="v38-eyebrow">CURATED FOR YOUR NEXT CHAPTER</span><h2>{destination ? `Stays around ${destination}` : 'Find your kind of stay'}</h2><p>{results.length} published {results.length === 1 ? 'property' : 'properties'} currently available</p></div><button className="v38-outline-btn" onClick={() => onOpenAccount()}>{session ? 'My Songa account' : 'Sign in'} <ArrowRight size={16}/></button></div>
    {error && <div className="v38-empty">{error}</div>}
    {loading ? <div className="v38-loading">Discovering available stays<span>···</span></div> : results.length === 0 ? <div className="v38-empty"><MapPin size={24}/><h3>No matching stays yet</h3><p>Try a nearby city, fewer guests or a wider nightly budget. New host listings appear here as soon as they are published.</p></div> :
      <div className="v38-property-grid">{results.map(home => {
        const cover = [...(home.images || [])].sort((a,b) => a.sort_order-b.sort_order)[0]?.public_url;
        const flightMatch = !!selectedFlight && (`${home.city} ${home.address}`.toLowerCase().includes(selectedFlight.destination.city.toLowerCase()) || home.city.toLowerCase().includes(selectedFlight.destination.code.toLowerCase()));
        return <article className="v38-property-card" key={home.id}>
          <button className="v38-property-image" onClick={() => setSelected(home)} style={cover ? { backgroundImage: `linear-gradient(180deg,transparent 48%,rgba(0,0,0,.48)),url("${cover}")` } : undefined} aria-label={`View ${home.title}`}>
            {!cover && <span className="v38-image-placeholder">S<span>O</span>NGA HOMES</span>}
            {flightMatch && <span className="v38-match-pill"><Plane size={12}/> Journey match</span>}
            <span className="v38-image-open">Explore stay <ArrowRight size={14}/></span>
          </button>
          <div className="v38-property-meta"><span>{home.property_type}</span><span>{home.available ? 'Host marked available' : 'Availability unconfirmed'}</span></div>
          <div className="v38-property-title-row"><h3>{home.title}</h3><button className={saved.includes(home.id) ? 'v38-icon-btn is-saved' : 'v38-icon-btn'} onClick={() => toggleSaved(home.id)} aria-label="Save property"><Heart size={17} fill={saved.includes(home.id) ? 'currentColor' : 'none'}/></button></div>
          <p className="v38-property-location"><MapPin size={14}/>{home.city}, {home.country}</p>
          <div className="v38-property-facts"><span><BedDouble size={14}/>{home.bedrooms} beds</span><span><Bath size={14}/>{home.bathrooms} baths</span><span><Users size={14}/>{home.max_guests} guests</span></div>
          <div className="v38-property-bottom"><div><strong>{money(home.currency, home.nightly_rate)}</strong><small> / night · host listed</small></div><button onClick={() => setSelected(home)}>View stay <ArrowRight size={15}/></button></div>
          <button className={compare.includes(home.id) ? 'v38-compare is-active' : 'v38-compare'} onClick={() => toggleCompare(home.id)}><GitCompareArrows size={13}/>{compare.includes(home.id) ? 'Added to compare' : 'Compare'}</button>
        </article>;
      })}</div>}
    {compare.length > 0 && <div className="v38-compare-tray"><span>{compare.length} stays selected to compare</span><button onClick={() => setCompare([])}>Clear comparison</button>{compare.map(id => <span key={id}>{homes.find(h=>h.id===id)?.title}</span>)}</div>}
    {selected && <div className="v38-modal-backdrop" role="presentation" onClick={() => setSelected(null)}><section className="v38-detail-modal" role="dialog" aria-modal="true" aria-label={selected.title} onClick={e => e.stopPropagation()}>
      <button className="v38-modal-close" onClick={() => setSelected(null)} aria-label="Close"><X size={19}/></button>
      <div className="v38-detail-gallery">{(selected.images || []).sort((a,b)=>a.sort_order-b.sort_order).slice(0,4).map(img => <img src={img.public_url} alt={selected.title} key={img.public_url}/>)}</div>
      <div className="v38-detail-content"><span className="v38-eyebrow">{selected.property_type} · {selected.city}, {selected.country}</span><h2>{selected.title}</h2><p>{selected.description}</p><div className="v38-property-facts"><span><BedDouble size={15}/>{selected.bedrooms} bedrooms</span><span><Bath size={15}/>{selected.bathrooms} bathrooms</span><span><Users size={15}/>{selected.max_guests} guests</span></div><div className="v38-amenities">{(selected.amenities || []).map(a=><span key={a}>{a}</span>)}</div><div className="v38-host-row"><div><strong>{selected.host_display_name}</strong><small>{selected.host_type === 'professional' ? 'Professional host' : 'Individual host'} · Host supplied details</small></div><button onClick={() => window.location.href = `mailto:${encodeURIComponent(selected.contact_email)}?subject=${encodeURIComponent('Songa Homes enquiry: '+selected.title)}`}>Enquire with host</button></div><p className="v38-disclaimer">Pricing and availability are supplied by the host. Songa has not confirmed a booking. Contact the host to confirm dates, total cost and house rules.</p></div>
    </section></div>}
  </section>;
}
