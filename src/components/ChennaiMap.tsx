import { useMemo, useState } from 'react';
import { Minus, Plus, RotateCcw, ArrowUpRight } from 'lucide-react';
import { CHENNAI_LOCALITIES } from '../data/chennaiListings';
import { formatInr } from '../services/storageService';
import { ChennaiLocality, ParkingListing } from '../types/parking';

interface ChennaiMapProps {
  listings: ParkingListing[];
  selectedId: string | null;
  hoveredId: string | null;
  selectedLocality: ChennaiLocality | 'All';
  onSelectListing: (listing: ParkingListing) => void;
  onFocusListing: (id: string | null) => void;
  onSelectLocality?: (locality: ChennaiLocality) => void;
}

// Bounding box covering Greater Chennai (Tambaram to Anna Nagar, Porur to Bay of Bengal)
const MAP_BOUNDS = {
  minLat: 12.875,
  maxLat: 13.115,
  minLng: 80.075,
  maxLng: 80.305,
};

function projectToPercent(lat: number, lng: number): { x: number; y: number } {
  const x = ((lng - MAP_BOUNDS.minLng) / (MAP_BOUNDS.maxLng - MAP_BOUNDS.minLng)) * 100;
  const y = ((MAP_BOUNDS.maxLat - lat) / (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat)) * 100;
  return {
    x: Math.min(94, Math.max(6, x)),
    y: Math.min(94, Math.max(6, y)),
  };
}

export function ChennaiMap({
  listings,
  selectedId,
  hoveredId,
  selectedLocality,
  onSelectListing,
  onFocusListing,
  onSelectLocality,
}: ChennaiMapProps) {
  const [zoom, setZoom] = useState(1);

  const activeListing = useMemo(
    () => listings.find((l) => l.id === selectedId) || null,
    [listings, selectedId]
  );

  // Compute subtle pan center if a specific locality is chosen
  const transformOrigin = useMemo(() => {
    if (selectedLocality === 'All') return '50% 50%';
    const meta = CHENNAI_LOCALITIES.find((loc) => loc.name === selectedLocality);
    if (!meta) return '50% 50%';
    const pos = projectToPercent(meta.coordinates.lat, meta.coordinates.lng);
    return `${pos.x}% ${pos.y}%`;
  }, [selectedLocality]);

  const effectiveZoom = selectedLocality !== 'All' && zoom === 1 ? 1.32 : zoom;

  return (
    <div className="relative w-full h-[460px] lg:h-[calc(100vh-148px)] min-h-[460px] rounded-xl border border-slate-200 bg-[#EEF4F8] overflow-hidden select-none">
      {/* Zoomable Map Canvas */}
      <div
        className="absolute inset-0 transition-transform duration-300 ease-out"
        style={{
          transform: `scale(${effectiveZoom})`,
          transformOrigin,
        }}
      >
        {/* Stylized Geographic Vector Base of Chennai */}
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Urban Land Base */}
          <rect width="1000" height="1000" fill="#F3F6F9" />

          {/* Subtle Latitude/Longitude Reference Grid */}
          <g stroke="#E2E8F0" strokeWidth="1">
            <line x1="200" y1="0" x2="200" y2="1000" />
            <line x1="400" y1="0" x2="400" y2="1000" />
            <line x1="600" y1="0" x2="600" y2="1000" />
            <line x1="800" y1="0" x2="800" y2="1000" />
            <line x1="0" y1="200" x2="1000" y2="200" />
            <line x1="0" y1="400" x2="1000" y2="400" />
            <line x1="0" y1="600" x2="1000" y2="600" />
            <line x1="0" y1="800" x2="1000" y2="800" />
          </g>

          {/* Bay of Bengal Coastline (East side of Chennai) */}
          <path
            d="M 885 0 L 1000 0 L 1000 1000 L 735 1000 C 745 870, 770 760, 792 640 C 814 520, 845 360, 868 200 C 876 130, 882 60, 885 0 Z"
            fill="#D8EAF7"
          />
          <path
            d="M 885 0 C 882 60, 876 130, 868 200 C 845 360, 814 520, 792 640 C 770 760, 745 870, 735 1000"
            fill="none"
            stroke="#93C5FD"
            strokeWidth="2.5"
          />

          {/* Green Belts: Guindy National Park / IIT Campus / Pallikaranai */}
          <ellipse cx="690" cy="480" rx="52" ry="38" fill="#DCF2E4" opacity="0.85" />
          <ellipse cx="620" cy="700" rx="45" ry="62" fill="#E0F2EA" opacity="0.7" />
          <ellipse cx="330" cy="340" rx="34" ry="26" fill="#DCEFE3" opacity="0.7" />

          {/* Adyar River & Cooum River */}
          <path
            d="M 120 490 Q 340 485, 520 465 T 820 445"
            fill="none"
            stroke="#BFDBFE"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M 100 220 Q 380 250, 620 235 T 870 215"
            fill="none"
            stroke="#BFDBFE"
            strokeWidth="8"
            strokeLinecap="round"
          />

          {/* Major Chennai Arterial Corridors */}
          {/* Anna Salai / GST Road (NE to SW) */}
          <path
            d="M 815 210 L 660 360 L 580 465 L 405 645 L 140 845"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* OMR Rajiv Gandhi IT Expressway (North-South coastal IT corridor) */}
          <path
            d="M 755 470 L 718 670 L 675 910"
            fill="none"
            stroke="#94A3B8"
            strokeWidth="4.5"
            strokeDasharray="10 6"
          />
          {/* Inner Ring Road / 100 Feet Road */}
          <path
            d="M 590 120 L 550 320 L 580 470 L 620 570"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="4"
          />
          {/* Mount Poonamallee High Road */}
          <path
            d="M 160 330 L 380 355 L 580 460"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="3.5"
          />

          {/* Water Label */}
          <text
            x="920"
            y="530"
            fill="#60A5FA"
            fontSize="16"
            fontWeight="600"
            letterSpacing="4"
            textAnchor="middle"
            transform="rotate(-82 920 530)"
          >
            BAY OF BENGAL
          </text>
        </svg>

        {/* Subtle Locality Reference Labels */}
        {CHENNAI_LOCALITIES.map((loc) => {
          const pos = projectToPercent(loc.coordinates.lat, loc.coordinates.lng);
          const isCurrentLoc = selectedLocality === loc.name;
          return (
            <button
              key={loc.name}
              type="button"
              onClick={() => onSelectLocality?.(loc.name)}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              className={`absolute -translate-x-1/2 translate-y-4 text-[10px] font-medium tracking-wide transition-colors cursor-pointer whitespace-nowrap ${
                isCurrentLoc
                  ? 'text-[#0B5FFF] font-semibold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {loc.name}
            </button>
          );
        })}

        {/* Listing Price Pins */}
        {listings.map((listing) => {
          const pos = projectToPercent(listing.coordinates.lat, listing.coordinates.lng);
          const isSelected = listing.id === selectedId;
          const isHovered = listing.id === hoveredId;

          return (
            <button
              key={listing.id}
              type="button"
              onClick={() => onFocusListing(isSelected ? null : listing.id)}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              aria-label={`${listing.title}, ${formatInr(listing.monthlyRentInr)} per month`}
              className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-md text-xs font-mono font-semibold tabular-nums transition-all duration-150 cursor-pointer whitespace-nowrap border ${
                isSelected
                  ? 'z-30 bg-[#0B5FFF] text-white border-[#0847C4] shadow-md scale-110'
                  : isHovered
                    ? 'z-20 bg-[#0A2540] text-white border-[#0A2540] shadow-md scale-105'
                    : 'z-10 bg-white text-slate-900 border-slate-300 hover:border-slate-900 shadow-xs'
              }`}
            >
              {formatInr(listing.monthlyRentInr)}
            </button>
          );
        })}
      </div>

      {/* Top Left Map Context Header */}
      <div className="absolute top-3 left-3 z-20 bg-white/95 backdrop-blur-sm border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 flex items-center gap-2">
        <span className="font-medium text-slate-900">Chennai Metro Map</span>
        <span aria-hidden="true" className="text-slate-300">·</span>
        <span className="tabular-nums text-slate-600">{listings.length} spaces shown</span>
      </div>

      {/* Top Right Zoom Controls */}
      <div className="absolute top-3 right-3 z-20 flex flex-col bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2, Number((z + 0.25).toFixed(2))))}
          aria-label="Zoom in map"
          className="w-9 h-9 flex items-center justify-center text-slate-700 hover:bg-slate-50 border-b border-slate-200 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
          aria-label="Zoom out map"
          className="w-9 h-9 flex items-center justify-center text-slate-700 hover:bg-slate-50 border-b border-slate-200 cursor-pointer"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            setZoom(1);
            onFocusListing(null);
          }}
          aria-label="Reset map view"
          className="w-9 h-9 flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Selected Pin Quick-Preview Card */}
      {activeListing ? (
        <div className="absolute bottom-3 left-3 right-3 z-30 bg-white border border-slate-200 rounded-xl p-3.5 shadow-lg flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs text-slate-500 flex items-center gap-1.5">
              <span>{activeListing.locality}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{activeListing.pinCode}</span>
              <span aria-hidden="true">·</span>
              <span>{activeListing.structureType}</span>
            </div>
            <h4 className="font-display text-sm font-semibold text-slate-900 truncate mt-0.5">
              {activeListing.title}
            </h4>
            <div className="text-xs text-slate-600 mt-1 flex items-center gap-2">
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {formatInr(activeListing.monthlyRentInr)}/mo
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="tabular-nums">
                {activeListing.dimensions.lengthFt} × {activeListing.dimensions.widthFt} ft
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelectListing(activeListing)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#0B5FFF] hover:bg-[#0847C4] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Details
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div className="absolute bottom-3 left-3 z-20 bg-white/90 backdrop-blur-sm border border-slate-200/80 rounded-lg px-3 py-1.5 text-[11px] text-slate-500">
          Select any price pin to inspect bay details · Interactive vector map ready for live Maps SDK
        </div>
      )}
    </div>
  );
}
