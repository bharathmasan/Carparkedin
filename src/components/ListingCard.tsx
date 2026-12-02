import { Heart, MapPin } from 'lucide-react';
import { formatInr } from '../services/storageService';
import { ParkingListing } from '../types/parking';
import { SafeImage } from './SafeImage';

interface ListingCardProps {
  listing: ParkingListing;
  isSaved: boolean;
  isHighlighted?: boolean;
  onToggleSave: (listingId: string) => void;
  onSelect: (listing: ParkingListing) => void;
  onHover?: (listingId: string | null) => void;
}

export function ListingCard({
  listing,
  isSaved,
  isHighlighted = false,
  onToggleSave,
  onSelect,
  onHover,
}: ListingCardProps) {
  const facilitySummary = [
    listing.facilities.covered ? 'Covered' : 'Open Gated',
    listing.facilities.cctv ? 'CCTV' : null,
    listing.facilities.access24x7 ? '24/7 Access' : null,
    listing.facilities.evCharging ? 'EV Ready' : null,
  ]
    .filter(Boolean)
    .slice(0, 4);

  return (
    <article
      onMouseEnter={() => onHover?.(listing.id)}
      onMouseLeave={() => onHover?.(null)}
      className={`group bg-white rounded-xl border transition-all duration-150 overflow-hidden flex flex-col ${
        isHighlighted
          ? 'border-[#0B5FFF] ring-1 ring-[#0B5FFF]/25'
          : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      {/* Photo Slot */}
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        <button
          type="button"
          onClick={() => onSelect(listing)}
          className="w-full h-full block text-left cursor-pointer focus-visible:outline-none"
          aria-label={`View details for ${listing.title}`}
        >
          <SafeImage
            src={listing.imageUrl}
            alt={`${listing.title} in ${listing.locality}, Chennai`}
            fallbackTitle={`${listing.locality} · ${listing.structureType}`}
            className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/65 via-slate-950/20 to-transparent pointer-events-none" />
          <div className="absolute bottom-3 left-3 right-12 flex items-center justify-between text-xs text-white/95 font-medium">
            <span className="truncate">
              {listing.structureType}
              {listing.isDemo ? ' · Demo Listing' : ''}
            </span>
          </div>
        </button>

        {/* Save Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(listing.id);
          }}
          aria-label={isSaved ? 'Remove from saved listings' : 'Save this parking space'}
          aria-pressed={isSaved}
          className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-white/95 hover:bg-white border border-slate-200/80 flex items-center justify-center transition-colors cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isSaved ? 'fill-rose-600 text-rose-600' : 'text-slate-700'
            }`}
          />
        </button>
      </div>

      {/* Card Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        {/* Clean unboxed location metadata */}
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          <span className="font-medium text-slate-700">{listing.locality}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{listing.pinCode}</span>
          <span aria-hidden="true">·</span>
          <span className="text-emerald-700 font-medium">{listing.availableFrom}</span>
        </div>

        {/* Title */}
        <button
          type="button"
          onClick={() => onSelect(listing)}
          className="mt-2 text-left cursor-pointer focus-visible:outline-none focus-visible:underline"
        >
          <h3 className="font-display text-base font-semibold text-slate-900 leading-snug group-hover:text-[#0B5FFF] transition-colors line-clamp-2">
            {listing.title}
          </h3>
        </button>

        <p className="mt-1 text-xs text-slate-500 truncate">{listing.landmark}</p>

        {/* Zero-pill facility line */}
        <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600 flex flex-wrap items-center gap-x-1.5 gap-y-1">
          {facilitySummary.map((item, idx) => (
            <span key={item} className="inline-flex items-center gap-1.5">
              {idx > 0 && <span aria-hidden="true" className="text-slate-300">·</span>}
              <span>{item}</span>
            </span>
          ))}
        </div>

        {/* Bottom Price & Action Row */}
        <div className="mt-auto pt-4 flex items-end justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="font-mono text-lg font-semibold text-slate-950 tabular-nums">
                {formatInr(listing.monthlyRentInr)}
              </span>
              <span className="text-xs text-slate-500">/month</span>
            </div>
            <div className="text-[11px] text-slate-500 tabular-nums">
              {listing.dimensions.lengthFt} × {listing.dimensions.widthFt} ft · Deposit{' '}
              {formatInr(listing.securityDepositInr)}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelect(listing)}
            className="px-3.5 py-2 text-xs font-medium text-slate-900 bg-slate-100 hover:bg-[#0A2540] hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Inspect Bay
          </button>
        </div>
      </div>
    </article>
  );
}
