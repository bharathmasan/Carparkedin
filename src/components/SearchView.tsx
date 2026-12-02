import { useMemo, useState } from 'react';
import { List, Map as MapIcon, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { CHENNAI_LOCALITIES } from '../data/chennaiListings';
import { formatInr } from '../services/storageService';
import {
  ChennaiLocality,
  ParkingListing,
  SearchFilters,
  VehicleType,
} from '../types/parking';
import { ChennaiMap } from './ChennaiMap';
import { ListingCard } from './ListingCard';

interface SearchViewProps {
  listings: ParkingListing[];
  savedIds: string[];
  filters: SearchFilters;
  onUpdateFilters: (next: SearchFilters) => void;
  onResetFilters: () => void;
  onToggleSave: (listingId: string) => void;
  onSelectListing: (listing: ParkingListing) => void;
}

const VEHICLE_OPTIONS: (VehicleType | 'All')[] = ['All', 'Hatchback', 'Sedan', 'SUV', 'EV'];

export function SearchView({
  listings,
  savedIds,
  filters,
  onUpdateFilters,
  onResetFilters,
  onToggleSave,
  onSelectListing,
}: SearchViewProps) {
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [focusedMapId, setFocusedMapId] = useState<string | null>(null);

  const filteredListings = useMemo(() => {
    const q = filters.query.trim().toLowerCase();

    const matched = listings.filter((item) => {
      if (item.status !== 'active') return false;

      if (filters.locality !== 'All' && item.locality !== filters.locality) {
        return false;
      }

      if (q) {
        const haystack = [
          item.title,
          item.locality,
          item.pinCode,
          item.address,
          item.landmark,
          item.structureType,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (item.monthlyRentInr > filters.maxRentInr) return false;

      if (filters.vehicleType !== 'All' && !item.vehicleTypes.includes(filters.vehicleType)) {
        return false;
      }

      if (filters.covered && !item.facilities.covered) return false;
      if (filters.cctv && !item.facilities.cctv) return false;
      if (filters.gatedSecurity && !item.facilities.gatedSecurity) return false;
      if (filters.access24x7 && !item.facilities.access24x7) return false;
      if (filters.evCharging && !item.facilities.evCharging) return false;

      return true;
    });

    return [...matched].sort((a, b) => {
      switch (filters.sortBy) {
        case 'rent-asc':
          return a.monthlyRentInr - b.monthlyRentInr;
        case 'rent-desc':
          return b.monthlyRentInr - a.monthlyRentInr;
        case 'size-desc':
          return (
            b.dimensions.lengthFt * b.dimensions.widthFt -
            a.dimensions.lengthFt * a.dimensions.widthFt
          );
        default:
          return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      }
    });
  }, [listings, filters]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.locality !== 'All') count++;
    if (filters.maxRentInr < 7000) count++;
    if (filters.vehicleType !== 'All') count++;
    if (filters.covered) count++;
    if (filters.cctv) count++;
    if (filters.gatedSecurity) count++;
    if (filters.access24x7) count++;
    if (filters.evCharging) count++;
    return count;
  }, [filters]);

  const toggleFacility = (
    key: 'covered' | 'cctv' | 'gatedSecurity' | 'access24x7' | 'evCharging'
  ) => {
    onUpdateFilters({
      ...filters,
      [key]: !filters[key],
    });
  };

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-64px)]">
      {/* Top Search & Locality Bar */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-3.5">
          {/* Search Input + Sort + Mobile Controls */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="flex-1 flex items-center gap-2.5 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus-within:bg-white focus-within:border-[#0B5FFF] focus-within:ring-2 focus-within:ring-[#0B5FFF]/15">
              <Search className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              <input
                type="text"
                value={filters.query}
                onChange={(e) => onUpdateFilters({ ...filters, query: e.target.value })}
                placeholder="Search Anna Nagar, Pondy Bazaar, Phoenix Mall, OMR, or PIN (e.g. 600040)..."
                aria-label="Search Chennai parking spaces"
                className="w-full text-sm text-slate-900 placeholder:text-slate-400 bg-transparent focus:outline-none"
              />
              {filters.query && (
                <button
                  type="button"
                  onClick={() => onUpdateFilters({ ...filters, query: '' })}
                  className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <select
                aria-label="Sort parking listings"
                value={filters.sortBy}
                onChange={(e) =>
                  onUpdateFilters({
                    ...filters,
                    sortBy: e.target.value as SearchFilters['sortBy'],
                  })
                }
                className="px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:border-[#0B5FFF]"
              >
                <option value="recommended">Sort: Recommended</option>
                <option value="rent-asc">Rent: Low to High</option>
                <option value="rent-desc">Rent: High to Low</option>
                <option value="size-desc">Largest Bay Area</option>
              </select>

              <button
                type="button"
                onClick={() => setShowFiltersMobile((v) => !v)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
              </button>

              {/* Mobile List / Map Switcher */}
              <div className="lg:hidden flex items-center p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setMobileView('list')}
                  aria-label="List view"
                  className={`p-1.5 rounded-md cursor-pointer ${
                    mobileView === 'list' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setMobileView('map')}
                  aria-label="Map view"
                  className={`p-1.5 rounded-md cursor-pointer ${
                    mobileView === 'map' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  <MapIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Locality Quick Selector Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => onUpdateFilters({ ...filters, locality: 'All' })}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filters.locality === 'All'
                  ? 'bg-[#0A2540] text-white border-[#0A2540]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
              }`}
            >
              All Chennai
            </button>
            {CHENNAI_LOCALITIES.map((loc) => (
              <button
                key={loc.name}
                type="button"
                onClick={() =>
                  onUpdateFilters({
                    ...filters,
                    locality: filters.locality === loc.name ? 'All' : loc.name,
                  })
                }
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filters.locality === loc.name
                    ? 'bg-[#0B5FFF] text-white border-[#0B5FFF]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                }`}
              >
                {loc.name}
              </button>
            ))}
          </div>

          {/* Detailed Filters Row (Always visible on lg+, toggleable on mobile) */}
          <div
            className={`${
              showFiltersMobile ? 'block' : 'hidden'
            } lg:flex lg:flex-wrap lg:items-center lg:justify-between gap-4 pt-3 border-t border-slate-100 space-y-3 lg:space-y-0`}
          >
            {/* Monthly Rent Slider */}
            <div className="flex items-center gap-3">
              <label
                htmlFor="filter-max-rent"
                className="text-xs font-medium text-slate-600 whitespace-nowrap"
              >
                Max Rent:
                <span className="font-mono font-semibold text-slate-950 ml-1.5 tabular-nums">
                  {formatInr(filters.maxRentInr)}
                </span>
              </label>
              <input
                id="filter-max-rent"
                type="range"
                min={2000}
                max={7000}
                step={200}
                value={filters.maxRentInr}
                onChange={(e) =>
                  onUpdateFilters({ ...filters, maxRentInr: Number(e.target.value) })
                }
                className="w-36 accent-[#0B5FFF] cursor-pointer"
              />
            </div>

            {/* Vehicle Type Segmented Control */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
              {VEHICLE_OPTIONS.map((vt) => (
                <button
                  key={vt}
                  type="button"
                  onClick={() => onUpdateFilters({ ...filters, vehicleType: vt })}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filters.vehicleType === vt
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {vt === 'All' ? 'Any Car' : vt}
                </button>
              ))}
            </div>

            {/* Facility Filter Buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { key: 'covered', label: 'Covered' },
                  { key: 'cctv', label: 'CCTV' },
                  { key: 'gatedSecurity', label: 'Gated' },
                  { key: 'access24x7', label: '24/7 Access' },
                  { key: 'evCharging', label: 'EV Charging' },
                ] as const
              ).map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={filters[key]}
                  onClick={() => toggleFacility(key)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                    filters[key]
                      ? 'bg-[#0B5FFF]/10 text-[#0B5FFF] border-[#0B5FFF]'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {label}
                </button>
              ))}

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-950 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Split Viewport: Listings + Interactive Chennai Map */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h1 className="font-display text-lg font-bold text-slate-950">
              {filters.locality === 'All'
                ? 'Monthly Parking Spaces in Chennai'
                : `Monthly Parking in ${filters.locality}, Chennai`}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {filteredListings.length}{' '}
              {filteredListings.length === 1 ? 'space matches' : 'spaces match'} your criteria ·
              Demonstration listings shown
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Listings Grid */}
          <div
            className={`lg:col-span-7 ${mobileView === 'map' ? 'hidden lg:block' : 'block'}`}
          >
            {filteredListings.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
                <h2 className="font-display text-base font-semibold text-slate-900">
                  No parking spaces match these exact filters
                </h2>
                <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto">
                  Try increasing your monthly rent ceiling, clearing facility filters, or viewing
                  all Chennai neighborhoods.
                </p>
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="mt-5 px-4 py-2 text-sm font-medium text-white bg-[#0A2540] hover:bg-[#14375C] rounded-lg transition-colors cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {filteredListings.map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    isSaved={savedIds.includes(listing.id)}
                    isHighlighted={focusedMapId === listing.id}
                    onToggleSave={onToggleSave}
                    onSelect={onSelectListing}
                    onHover={setHoveredId}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Sticky Interactive Chennai Map */}
          <div
            className={`lg:col-span-5 lg:sticky lg:top-20 ${
              mobileView === 'list' ? 'hidden lg:block' : 'block'
            }`}
          >
            <ChennaiMap
              listings={filteredListings}
              selectedId={focusedMapId}
              hoveredId={hoveredId}
              selectedLocality={filters.locality}
              onSelectListing={onSelectListing}
              onFocusListing={setFocusedMapId}
              onSelectLocality={(loc) =>
                onUpdateFilters({
                  ...filters,
                  locality: filters.locality === loc ? 'All' : loc,
                })
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}
