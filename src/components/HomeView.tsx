import { FormEvent, useMemo, useState } from 'react';
import { ArrowRight, Calculator, MapPin, Search } from 'lucide-react';
import { CHENNAI_IMAGES, CHENNAI_LOCALITIES } from '../data/chennaiListings';
import { formatInr } from '../services/storageService';
import { ChennaiLocality, ParkingListing } from '../types/parking';
import { ListingCard } from './ListingCard';
import { SafeImage } from './SafeImage';

interface HomeViewProps {
  listings: ParkingListing[];
  savedIds: string[];
  onToggleSave: (listingId: string) => void;
  onSelectListing: (listing: ParkingListing) => void;
  onSearchSubmit: (query: string, locality?: ChennaiLocality | 'All') => void;
  onGoToListSpace: () => void;
}

export function HomeView({
  listings,
  savedIds,
  onToggleSave,
  onSelectListing,
  onSearchSubmit,
  onGoToListSpace,
}: HomeViewProps) {
  const [heroQuery, setHeroQuery] = useState('');
  const [featuredLocality, setFeaturedLocality] = useState<ChennaiLocality | 'All'>('All');

  // Interactive Chennai Space Owner Earnings Estimator state
  const [estLocality, setEstLocality] = useState<ChennaiLocality>('Anna Nagar');
  const [estCovered, setEstCovered] = useState(true);
  const [estEvReady, setEstEvReady] = useState(false);

  const activeListings = useMemo(
    () => listings.filter((item) => item.status === 'active'),
    [listings]
  );

  const featuredListings = useMemo(() => {
    const pool =
      featuredLocality === 'All'
        ? activeListings.filter((item) => item.featured)
        : activeListings.filter((item) => item.locality === featuredLocality);
    return (pool.length > 0 ? pool : activeListings).slice(0, 6);
  }, [activeListings, featuredLocality]);

  const estimatedMonthlyEarnings = useMemo(() => {
    const base =
      CHENNAI_LOCALITIES.find((l) => l.name === estLocality)?.avgMonthlyRentInr || 3200;
    const coveredDelta = estCovered ? 450 : -500;
    const evDelta = estEvReady ? 650 : 0;
    return Math.max(1800, base + coveredDelta + evDelta);
  }, [estLocality, estCovered, estEvReady]);

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = heroQuery.trim();
    const matchedLoc = CHENNAI_LOCALITIES.find(
      (loc) =>
        loc.name.toLowerCase() === trimmed.toLowerCase() || loc.pinCode === trimmed
    );
    if (matchedLoc) {
      onSearchSubmit('', matchedLoc.name);
    } else {
      onSearchSubmit(trimmed, 'All');
    }
  };

  return (
    <div className="bg-[#F8FAFC]">
      {/* 1. HERO SECTION — Balanced 1440px Split with Stretched Media */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Left Proposition & Search */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#0B5FFF] tracking-wide mb-3">
                Chennai, Tamil Nadu · Monthly Car Parking Marketplace
              </p>

              <h1
                className="font-display font-bold text-slate-950 tracking-tight leading-[1.08] max-w-xl"
                style={{
                  fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)',
                  textWrap: 'balance',
                }}
              >
                Find Your Perfect Parking Space in Chennai.
              </h1>

              <p className="mt-5 text-base text-slate-600 leading-relaxed max-w-lg">
                Rent verified monthly car parking inside gated apartments, private villas, and
                commercial compounds across Chennai — or turn your unused bay into steady monthly
                income.
              </p>

              {/* Integrated Location / PIN Search Form */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-7 bg-white border border-slate-300 rounded-xl p-1.5 flex flex-col sm:flex-row gap-2 focus-within:border-[#0B5FFF] focus-within:ring-2 focus-within:ring-[#0B5FFF]/15 transition-all"
              >
                <div className="flex-1 flex items-center gap-2.5 px-3 py-2">
                  <Search className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  <input
                    type="text"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="Area, landmark, or PIN (e.g. Anna Nagar, 600040, OMR)"
                    aria-label="Search parking by Chennai area, landmark, or PIN code"
                    className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 text-sm font-medium text-white bg-[#0B5FFF] hover:bg-[#0847C4] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Search Spaces
                </button>
              </form>

              {/* Quick Locality Jump Links */}
              <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
                <span className="text-slate-400">Popular:</span>
                {(['Anna Nagar', 'T. Nagar', 'Adyar', 'Velachery', 'OMR'] as ChennaiLocality[]).map(
                  (loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => onSearchSubmit('', loc)}
                      className="text-slate-600 hover:text-[#0B5FFF] underline-offset-4 hover:underline transition-colors cursor-pointer"
                    >
                      {loc}
                    </button>
                  )
                )}
              </div>

              {/* Dual-Audience CTAs */}
              <div className="mt-7 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSearchSubmit('', 'All')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0A2540] hover:bg-[#14375C] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Find Parking
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onGoToListSpace}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-900 bg-white border border-slate-300 hover:border-slate-900 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  List Your Parking Space
                </button>
              </div>
            </div>

            {/* Right Architectural Media Anchor */}
            <div className="lg:col-span-6">
              <div className="relative h-72 sm:h-96 lg:h-full min-h-[380px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                <SafeImage
                  src={CHENNAI_IMAGES.hero}
                  alt="Covered residential stilt car parking space inside a gated compound in Chennai"
                  fallbackTitle="Covered Gated Parking in Chennai"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/75 via-slate-950/30 to-transparent pointer-events-none" />
                <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4 text-white">
                  <div>
                    <p className="text-xs text-white/80">Featured Demonstration Bay · Adyar 600020</p>
                    <p className="font-display text-sm sm:text-base font-semibold">
                      Covered Gated Stilt · CCTV & 24/7 Access
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-base font-semibold tabular-nums">₹4,400</p>
                    <p className="text-[11px] text-white/80">per month</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-column Chennai Market Overview Strip below hero split */}
          <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="font-mono text-2xl font-bold text-slate-950 tabular-nums">
                {activeListings.length}
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Active Chennai demonstration bays listed
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-slate-950 tabular-nums">9</p>
              <p className="text-xs text-slate-600 mt-1">
                Key Chennai localities from Anna Nagar to Sholinganallur
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-slate-950 tabular-nums">
                ₹2,200 – ₹4,800
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Typical monthly rent range across residential bays
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-slate-950 tabular-nums">0%</p>
              <p className="text-xs text-slate-600 mt-1">
                Upfront fee to browse, enquire, or publish a space
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED PARKING LISTINGS IN CHENNAI */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Sample Chennai Inventory · Demonstration Listings
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight mt-1">
              Featured monthly spaces across Chennai
            </h2>
          </div>

          {/* Interactive Locality Filter Tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto max-w-full">
            {(['All', 'Anna Nagar', 'Adyar', 'OMR', 'T. Nagar', 'Velachery'] as const).map(
              (loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setFeaturedLocality(loc)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    featuredLocality === loc
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {loc === 'All' ? 'All Featured' : loc}
                </button>
              )
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredListings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              isSaved={savedIds.includes(listing.id)}
              onToggleSave={onToggleSave}
              onSelect={onSelectListing}
            />
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => onSearchSubmit('', featuredLocality)}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-slate-900 bg-white border border-slate-300 hover:border-slate-950 rounded-lg transition-colors cursor-pointer"
          >
            Browse All Chennai Spaces & Map
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 3. HOW CARPARKEDIN WORKS & SPACE OWNER EARNINGS ESTIMATOR */}
      <section id="how-it-works" className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Editorial Numbered Process */}
            <div className="lg:col-span-7">
              <p className="text-xs font-medium text-[#0B5FFF]">
                Simple Monthly Rentals · Inspired by Managed Living Standards
              </p>
              <h2
                className="font-display text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight mt-1.5 max-w-xl"
                style={{ textWrap: 'balance' }}
              >
                Reliable monthly parking without brokerage friction.
              </h2>

              <div className="mt-8 divide-y divide-slate-200 border-t border-b border-slate-200">
                <div className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
                  <div className="sm:col-span-4 font-display text-sm font-semibold text-slate-950">
                    01. Search by locality & fit
                  </div>
                  <p className="sm:col-span-8 text-sm text-slate-600 leading-relaxed">
                    Filter bays across Anna Nagar, Adyar, OMR, Velachery, and beyond by exact bay
                    dimensions, covered roof protection, CCTV, EV charging, and monthly budget in
                    INR.
                  </p>
                </div>

                <div className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
                  <div className="sm:col-span-4 font-display text-sm font-semibold text-slate-950">
                    02. Inspect & confirm terms
                  </div>
                  <p className="sm:col-span-8 text-sm text-slate-600 leading-relaxed">
                    Message the apartment resident, homeowner, or facility manager directly to verify
                    turning radius, RFID/gate access timings, and refundable security deposit terms.
                  </p>
                </div>

                <div className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
                  <div className="sm:col-span-4 font-display text-sm font-semibold text-slate-950">
                    03. Park monthly with peace of mind
                  </div>
                  <p className="sm:col-span-8 text-sm text-slate-600 leading-relaxed">
                    Move your car off congested streets and monsoon-prone curbs into a dedicated,
                    predictable bay with clear monthly billing and owner accountability.
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive Space Owner Earnings Estimator */}
            <div className="lg:col-span-5 bg-[#0A2540] text-white rounded-2xl p-6 sm:p-7">
              <div className="flex items-center gap-2 text-xs font-medium text-sky-300">
                <Calculator className="w-4 h-4" aria-hidden="true" />
                <span>For Chennai Homeowners & Apartment Residents</span>
              </div>
              <h3 className="font-display text-xl font-bold mt-2">
                Estimate your unused bay’s monthly earnings
              </h3>
              <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                Have a second stilt bay or an empty villa driveway? See what similar demonstration
                listings earn per month.
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="estimator-locality"
                    className="block text-xs font-medium text-slate-300 mb-1.5"
                  >
                    Chennai Locality
                  </label>
                  <select
                    id="estimator-locality"
                    value={estLocality}
                    onChange={(e) => setEstLocality(e.target.value as ChennaiLocality)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white/10 border border-white/20 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-400"
                  >
                    {CHENNAI_LOCALITIES.map((loc) => (
                      <option key={loc.name} value={loc.name} className="text-slate-900">
                        {loc.name} ({loc.pinCode})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setEstCovered((v) => !v)}
                    aria-pressed={estCovered}
                    className={`py-2.5 px-3 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                      estCovered
                        ? 'bg-white text-slate-950 border-white'
                        : 'bg-transparent text-slate-200 border-white/20 hover:border-white/40'
                    }`}
                  >
                    Covered Stilt / Roof
                  </button>
                  <button
                    type="button"
                    onClick={() => setEstEvReady((v) => !v)}
                    aria-pressed={estEvReady}
                    className={`py-2.5 px-3 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                      estEvReady
                        ? 'bg-white text-slate-950 border-white'
                        : 'bg-transparent text-slate-200 border-white/20 hover:border-white/40'
                    }`}
                  >
                    EV Plug Point
                  </button>
                </div>

                <div className="pt-4 border-t border-white/15 flex items-baseline justify-between">
                  <div>
                    <p className="text-xs text-slate-300">Estimated monthly rent</p>
                    <p className="font-mono text-3xl font-bold text-white tabular-nums mt-0.5">
                      {formatInr(estimatedMonthlyEarnings)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-300">Annualized</p>
                    <p className="font-mono text-sm font-semibold text-sky-300 tabular-nums mt-0.5">
                      {formatInr(estimatedMonthlyEarnings * 12)}/yr
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onGoToListSpace}
                  className="w-full py-3 px-4 text-sm font-medium text-white bg-[#0B5FFF] hover:bg-[#1D6BFF] rounded-lg transition-colors cursor-pointer"
                >
                  List Your Parking Space
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CHENNAI NEIGHBORHOOD DIRECTORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-slate-500">Chennai Coverage</p>
            <h2 className="font-display text-2xl font-bold text-slate-950 tracking-tight mt-1">
              Explore parking by Chennai locality
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Select any neighborhood to filter available bays and inspect on the map.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CHENNAI_LOCALITIES.map((loc) => {
            const count = activeListings.filter((l) => l.locality === loc.name).length;
            return (
              <button
                key={loc.name}
                type="button"
                onClick={() => onSearchSubmit('', loc.name)}
                className="group text-left bg-white border border-slate-200 hover:border-[#0B5FFF] rounded-xl p-4 sm:p-5 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      <span>{loc.zone}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{loc.pinCode}</span>
                    </div>
                    <h3 className="font-display text-base font-semibold text-slate-950 group-hover:text-[#0B5FFF] transition-colors mt-1">
                      {loc.name}
                    </h3>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      ~{formatInr(loc.avgMonthlyRentInr)}
                    </span>
                    <span className="block text-[11px] text-slate-500">/mo avg</span>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="truncate pr-2">{loc.landmarks.slice(0, 2).join(' · ')}</span>
                  <span className="font-mono tabular-nums text-slate-700 font-medium shrink-0">
                    {count} {count === 1 ? 'bay' : 'bays'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. QUIET FOOTER */}
      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="font-display text-base font-bold text-slate-950">Carparkedin</p>
            <p className="text-xs text-slate-500 mt-1 max-w-md leading-relaxed">
              Monthly car parking rental marketplace focused on Chennai, Tamil Nadu. All preloaded
              listings, booking requests, and messages are clearly marked demonstration records
              structured for future backend, maps, and payment integration.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={() => onSearchSubmit('', 'All')}
              className="hover:text-slate-950 cursor-pointer"
            >
              Find Parking
            </button>
            <button
              type="button"
              onClick={onGoToListSpace}
              className="hover:text-slate-950 cursor-pointer"
            >
              List Your Space
            </button>
            <span className="text-slate-400">© 2026 Carparkedin Chennai MVP</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
