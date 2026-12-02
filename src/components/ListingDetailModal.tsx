import { FormEvent, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Heart,
  MapPin,
  MessageSquare,
  Ruler,
  ShieldCheck,
  X,
} from 'lucide-react';
import { formatInr } from '../services/storageService';
import {
  BookingRequest,
  ParkingListing,
  UserProfile,
  VehicleType,
} from '../types/parking';
import { SafeImage } from './SafeImage';

interface ListingDetailModalProps {
  listing: ParkingListing | null;
  isSaved: boolean;
  currentUser: UserProfile | null;
  onClose: () => void;
  onToggleSave: (listingId: string) => void;
  onRequireAuth: () => void;
  onCreateBooking: (request: Omit<BookingRequest, 'id' | 'createdAt' | 'status' | 'isSimulated'>) => void;
  onSendMessage: (listing: ParkingListing, messageText: string) => void;
}

export function ListingDetailModal({
  listing,
  isSaved,
  currentUser,
  onClose,
  onToggleSave,
  onRequireAuth,
  onCreateBooking,
  onSendMessage,
}: ListingDetailModalProps) {
  const [activeTab, setActiveTab] = useState<'book' | 'message'>('book');
  const [vehicleType, setVehicleType] = useState<VehicleType>('Sedan');
  const [vehicleModel, setVehicleModel] = useState(currentUser?.vehicleModel || '');
  const [startDate, setStartDate] = useState('2026-12-15');
  const [durationMonths, setDurationMonths] = useState(6);
  const [note, setNote] = useState('');
  const [messageText, setMessageText] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!listing) return null;

  const facilityEntries: { label: string; enabled: boolean }[] = [
    { label: 'Covered Parking', enabled: listing.facilities.covered },
    { label: 'CCTV Surveillance', enabled: listing.facilities.cctv },
    { label: 'Gated Security', enabled: listing.facilities.gatedSecurity },
    { label: '24/7 Access', enabled: listing.facilities.access24x7 },
    { label: 'EV Charging Point', enabled: listing.facilities.evCharging },
    { label: 'On-site Security Guard', enabled: listing.facilities.securityGuard },
  ];

  const handleBookingSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    if (!vehicleModel.trim()) {
      setError('Please enter your car make and model so the owner can confirm bay clearance.');
      return;
    }
    onCreateBooking({
      listingId: listing.id,
      listingTitle: listing.title,
      locality: listing.locality,
      monthlyRentInr: listing.monthlyRentInr,
      securityDepositInr: listing.securityDepositInr,
      renterId: currentUser.id,
      renterName: currentUser.name,
      renterPhone: currentUser.phone,
      ownerId: listing.ownerId,
      ownerName: listing.ownerName,
      vehicleType,
      vehicleModel: vehicleModel.trim(),
      startDate,
      durationMonths,
      note: note.trim() || 'Interested in inspecting the parking bay before monthly move-in.',
    });
    setFeedback(
      'Demo booking request sent. No payment has been charged — track status anytime in your Dashboard.'
    );
    setNote('');
  };

  const handleMessageSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    if (messageText.trim().length < 4) {
      setError('Please write a short question for the parking space owner.');
      return;
    }
    onSendMessage(listing, messageText.trim());
    setMessageText('');
    setFeedback('Enquiry sent to the owner. You can continue the conversation in Dashboard → Messages.');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="listing-detail-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] overflow-y-auto shadow-2xl">
        {/* Top Bar */}
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-5 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">
              <span className="font-medium text-slate-700">{listing.locality}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">PIN {listing.pinCode}</span>
              <span aria-hidden="true">·</span>
              <span>{listing.structureType}</span>
              {listing.isDemo && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-600 font-medium">Demonstration Listing</span>
                </>
              )}
            </div>
            <h2
              id="listing-detail-title"
              className="font-display text-lg sm:text-xl font-bold text-slate-950 truncate mt-0.5"
            >
              {listing.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSave(listing.id)}
              aria-label={isSaved ? 'Remove from saved spaces' : 'Save parking space'}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 hover:border-slate-300 text-slate-700 transition-colors cursor-pointer"
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  isSaved ? 'fill-rose-600 text-rose-600' : 'text-slate-600'
                }`}
              />
              <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close listing details"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-slate-950 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Two-Column Content */}
        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Left Column: Visual & Specifications */}
          <div className="lg:col-span-7 space-y-6">
            <div className="aspect-[16/10] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <SafeImage
                src={listing.imageUrl}
                alt={`${listing.title} in ${listing.locality}, Chennai`}
                fallbackTitle={listing.title}
              />
            </div>

            {/* Address & Landmark */}
            <div className="space-y-2">
              <div className="flex items-start gap-2 text-sm text-slate-700">
                <MapPin className="w-4 h-4 text-[#0B5FFF] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-medium text-slate-900">{listing.address}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{listing.landmark}</p>
                </div>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed pt-1">
                {listing.description}
              </p>
            </div>

            {/* Technical Bay Specs */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 py-4 border-y border-slate-200">
              <div>
                <div className="text-xs text-slate-500 flex items-center gap-1.5">
                  <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Bay Dimensions</span>
                </div>
                <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums mt-1">
                  {listing.dimensions.lengthFt} × {listing.dimensions.widthFt} ft
                </p>
                {listing.dimensions.clearanceFt && (
                  <p className="text-[11px] text-slate-500 tabular-nums">
                    Height clearance: {listing.dimensions.clearanceFt} ft
                  </p>
                )}
              </div>

              <div>
                <div className="text-xs text-slate-500 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Access Timings</span>
                </div>
                <p className="text-sm font-semibold text-slate-900 mt-1">
                  {listing.accessTimings}
                </p>
                <p className="text-[11px] text-emerald-700 font-medium">
                  Available: {listing.availableFrom}
                </p>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <div className="text-xs text-slate-500 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Vehicle Fit</span>
                </div>
                <p className="text-sm font-semibold text-slate-900 mt-1">
                  {listing.vehicleTypes.join(' · ')}
                </p>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  {listing.availableSlots} {listing.availableSlots === 1 ? 'bay' : 'bays'} open
                </p>
              </div>
            </div>

            {/* Facilities Grid */}
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900 mb-3">
                Security & Facility Checklist
              </h3>
              <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
                {facilityEntries.map((item) => (
                  <div
                    key={item.label}
                    className={`flex items-center gap-2 ${
                      item.enabled ? 'text-slate-800' : 'text-slate-400 line-through'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        item.enabled ? 'text-emerald-600' : 'text-slate-300'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Host Info */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500">Listed by</p>
                <p className="text-sm font-semibold text-slate-900">{listing.ownerName}</p>
                <p className="text-xs text-slate-500">
                  {listing.ownerRoleLabel} · {listing.ownerResponseTime}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Pricing & Interactive Booking / Enquiry Panel */}
          <div className="lg:col-span-5">
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 sticky top-20">
              {/* Price Header */}
              <div className="flex items-baseline justify-between pb-4 border-b border-slate-200">
                <div>
                  <span className="font-mono text-2xl font-bold text-slate-950 tabular-nums">
                    {formatInr(listing.monthlyRentInr)}
                  </span>
                  <span className="text-xs text-slate-500"> / month</span>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500">Refundable deposit</div>
                  <div className="font-mono text-sm font-semibold text-slate-800 tabular-nums">
                    {formatInr(listing.securityDepositInr)}
                  </div>
                </div>
              </div>

              {/* Action Tabs */}
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-200/70 rounded-lg my-4">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('book');
                    setFeedback(null);
                    setError(null);
                  }}
                  className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    activeTab === 'book'
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  Request Monthly Bay
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('message');
                    setFeedback(null);
                    setError(null);
                  }}
                  className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                    activeTab === 'message'
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Message Owner
                </button>
              </div>

              {feedback ? (
                <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 space-y-3">
                  <p className="font-medium leading-snug">{feedback}</p>
                  <button
                    type="button"
                    onClick={() => setFeedback(null)}
                    className="text-xs font-semibold text-emerald-800 underline cursor-pointer"
                  >
                    Send another request or enquiry
                  </button>
                </div>
              ) : activeTab === 'book' ? (
                <form onSubmit={handleBookingSubmit} className="space-y-3.5">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="detail-vehicle-type"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Vehicle type
                      </label>
                      <select
                        id="detail-vehicle-type"
                        value={vehicleType}
                        onChange={(e) => setVehicleType(e.target.value as VehicleType)}
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]/25 focus:border-[#0B5FFF]"
                      >
                        {listing.vehicleTypes.map((vt) => (
                          <option key={vt} value={vt}>
                            {vt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="detail-duration"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Term length
                      </label>
                      <select
                        id="detail-duration"
                        value={durationMonths}
                        onChange={(e) => setDurationMonths(Number(e.target.value))}
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]/25 focus:border-[#0B5FFF]"
                      >
                        <option value={1}>1 month</option>
                        <option value={3}>3 months</option>
                        <option value={6}>6 months</option>
                        <option value={12}>12 months</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="detail-vehicle-model"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Car make & model
                    </label>
                    <input
                      id="detail-vehicle-model"
                      type="text"
                      value={vehicleModel}
                      onChange={(e) => setVehicleModel(e.target.value)}
                      placeholder="e.g. Maruti Baleno / Hyundai Creta"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]/25 focus:border-[#0B5FFF]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="detail-start-date"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Preferred move-in date
                    </label>
                    <input
                      id="detail-start-date"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]/25 focus:border-[#0B5FFF]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="detail-note"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Note to owner (optional)
                    </label>
                    <textarea
                      id="detail-note"
                      rows={2}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Share preferred inspection time or parking timings..."
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]/25 focus:border-[#0B5FFF]"
                    />
                  </div>

                  {/* Cost Summary */}
                  <div className="pt-2 border-t border-slate-200 space-y-1 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>First month rent</span>
                      <span className="font-mono tabular-nums text-slate-900">
                        {formatInr(listing.monthlyRentInr)}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Refundable security deposit</span>
                      <span className="font-mono tabular-nums text-slate-900">
                        {formatInr(listing.securityDepositInr)}
                      </span>
                    </div>
                    <div className="flex justify-between font-semibold text-slate-950 pt-1.5 border-t border-slate-200">
                      <span>Estimated move-in total</span>
                      <span className="font-mono tabular-nums">
                        {formatInr(listing.monthlyRentInr + listing.securityDepositInr)}
                      </span>
                    </div>
                  </div>

                  {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#0B5FFF] hover:bg-[#0847C4] rounded-lg transition-colors cursor-pointer"
                  >
                    {currentUser ? 'Submit Booking Request' : 'Sign In to Request Bay'}
                  </button>

                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Simulated reservation request for demonstration. No online payment or real financial
                    transaction is processed in this MVP.
                  </p>
                </form>
              ) : (
                <form onSubmit={handleMessageSubmit} className="space-y-3.5">
                  <div>
                    <label
                      htmlFor="detail-msg"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Ask {listing.ownerName} about this bay
                    </label>
                    <textarea
                      id="detail-msg"
                      rows={4}
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder="Hi, I'd like to check the gate width and schedule a quick bay inspection..."
                      className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]/25 focus:border-[#0B5FFF]"
                    />
                  </div>
                  {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}
                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#0A2540] hover:bg-[#14375C] rounded-lg transition-colors cursor-pointer"
                  >
                    {currentUser ? 'Send Enquiry' : 'Sign In to Message Owner'}
                  </button>
                  <p className="text-[11px] text-slate-500">
                    Messages are saved locally in your Dashboard conversation thread.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
