import { FormEvent, useMemo, useState } from 'react';
import {
  Check,
  Edit3,
  Heart,
  LogOut,
  MessageSquare,
  PauseCircle,
  PlayCircle,
  Plus,
  RotateCcw,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { CHENNAI_LOCALITIES } from '../data/chennaiListings';
import { formatInr } from '../services/storageService';
import {
  BookingRequest,
  BookingRequestStatus,
  ChennaiLocality,
  MessageThread,
  ParkingListing,
  UserProfile,
  UserRole,
} from '../types/parking';
import { ListingCard } from './ListingCard';
import { SafeImage } from './SafeImage';

interface DashboardViewProps {
  currentUser: UserProfile | null;
  listings: ParkingListing[];
  savedIds: string[];
  bookingRequests: BookingRequest[];
  messageThreads: MessageThread[];
  onOpenAuth: () => void;
  onSignOut: () => void;
  onUpdateProfile: (profile: UserProfile) => void;
  onToggleSave: (listingId: string) => void;
  onSelectListing: (listing: ParkingListing) => void;
  onGoToSearch: () => void;
  onGoToListSpace: () => void;
  onEditListing: (listing: ParkingListing) => void;
  onToggleListingStatus: (listingId: string) => void;
  onDeleteListing: (listingId: string) => void;
  onUpdateBookingStatus: (requestId: string, status: BookingRequestStatus) => void;
  onReplyMessage: (threadId: string, text: string, role: UserRole) => void;
  onResetDemoData: () => void;
}

type RenterTab = 'saved' | 'requests' | 'messages' | 'profile';
type OwnerTab = 'listings' | 'requests' | 'messages' | 'profile';

const STATUS_LABELS: Record<BookingRequestStatus, { text: string; className: string }> = {
  pending: { text: 'Pending Owner Review', className: 'text-amber-700' },
  approved: { text: 'Approved (Simulated)', className: 'text-emerald-700' },
  declined: { text: 'Declined', className: 'text-rose-700' },
  cancelled: { text: 'Cancelled by Renter', className: 'text-slate-500' },
};

export function DashboardView({
  currentUser,
  listings,
  savedIds,
  bookingRequests,
  messageThreads,
  onOpenAuth,
  onSignOut,
  onUpdateProfile,
  onToggleSave,
  onSelectListing,
  onGoToSearch,
  onGoToListSpace,
  onEditListing,
  onToggleListingStatus,
  onDeleteListing,
  onUpdateBookingStatus,
  onReplyMessage,
  onResetDemoData,
}: DashboardViewProps) {
  const [dashboardMode, setDashboardMode] = useState<UserRole>(currentUser?.role || 'renter');
  const [renterTab, setRenterTab] = useState<RenterTab>('saved');
  const [ownerTab, setOwnerTab] = useState<OwnerTab>('listings');
  const [activeThreadId, setActiveThreadId] = useState<string | null>(
    messageThreads[0]?.id || null
  );
  const [replyText, setReplyText] = useState('');
  const [profileSavedNotice, setProfileSavedNotice] = useState(false);

  // Editable Profile form state
  const [profName, setProfName] = useState(currentUser?.name || '');
  const [profPhone, setProfPhone] = useState(currentUser?.phone || '');
  const [profLocality, setProfLocality] = useState<ChennaiLocality>(
    currentUser?.preferredLocality || 'Anna Nagar'
  );
  const [profVehicleModel, setProfVehicleModel] = useState(currentUser?.vehicleModel || '');
  const [profVehicleNum, setProfVehicleNum] = useState(currentUser?.vehicleNumber || '');

  const savedListings = useMemo(
    () => listings.filter((l) => savedIds.includes(l.id)),
    [listings, savedIds]
  );

  const myListings = useMemo(
    () => (currentUser ? listings.filter((l) => l.ownerId === currentUser.id) : []),
    [listings, currentUser]
  );

  const renterRequests = useMemo(
    () => (currentUser ? bookingRequests.filter((r) => r.renterId === currentUser.id) : []),
    [bookingRequests, currentUser]
  );

  const ownerRequests = useMemo(
    () => (currentUser ? bookingRequests.filter((r) => r.ownerId === currentUser.id) : []),
    [bookingRequests, currentUser]
  );

  const relevantThreads = useMemo(() => {
    if (!currentUser) return [];
    return messageThreads.filter((t) =>
      dashboardMode === 'owner' ? t.ownerId === currentUser.id : t.renterId === currentUser.id
    );
  }, [messageThreads, currentUser, dashboardMode]);

  const selectedThread = useMemo(() => {
    if (relevantThreads.length === 0) return null;
    return relevantThreads.find((t) => t.id === activeThreadId) || relevantThreads[0];
  }, [relevantThreads, activeThreadId]);

  if (!currentUser) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center">
          <p className="text-xs font-medium text-[#0B5FFF]">Member Workspace</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 mt-2">
            Sign in to access your Carparkedin Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-3 max-w-md mx-auto leading-relaxed">
            Manage saved Chennai parking bays, track monthly booking requests, reply to owners or
            renters, and manage your listed spaces.
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="mt-6 px-6 py-3 text-sm font-medium text-white bg-[#0A2540] hover:bg-[#14375C] rounded-lg transition-colors cursor-pointer"
          >
            Sign In / Register
          </button>
        </div>
      </div>
    );
  }

  const activeOwnerListingsCount = myListings.filter((l) => l.status === 'active').length;
  const potentialMonthlyEarnings = myListings
    .filter((l) => l.status === 'active')
    .reduce((sum, item) => sum + item.monthlyRentInr, 0);

  const handleSendReply = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedThread || !replyText.trim()) return;
    onReplyMessage(selectedThread.id, replyText.trim(), dashboardMode);
    setReplyText('');
  };

  const handleProfileSave = (e: FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...currentUser,
      name: profName.trim() || currentUser.name,
      phone: profPhone.trim() || currentUser.phone,
      preferredLocality: profLocality,
      vehicleModel: profVehicleModel.trim() || undefined,
      vehicleNumber: profVehicleNum.trim() || undefined,
    });
    setProfileSavedNotice(true);
    setTimeout(() => setProfileSavedNotice(false), 3000);
  };

  const renderMessagesSection = () => {
    if (relevantThreads.length === 0) {
      return (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
          <MessageSquare className="w-7 h-7 text-slate-400 mx-auto mb-3" />
          <h3 className="font-display text-base font-semibold text-slate-900">
            No conversations in your {dashboardMode === 'owner' ? 'Owner' : 'Renter'} inbox yet
          </h3>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            {dashboardMode === 'owner'
              ? 'When Chennai car owners message you about your listed spaces, threads will appear here.'
              : 'Open any parking listing and click Message Owner to ask about bay fit or inspection timings.'}
          </p>
          {dashboardMode === 'renter' && (
            <button
              type="button"
              onClick={onGoToSearch}
              className="mt-5 px-4 py-2 text-xs font-medium text-white bg-[#0B5FFF] rounded-lg cursor-pointer"
            >
              Browse Chennai Spaces
            </button>
          )}
        </div>
      );
    }

    return (
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[420px]">
        {/* Thread List */}
        <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-slate-200 divide-y divide-slate-100">
          {relevantThreads.map((thread) => {
            const isSelected = selectedThread?.id === thread.id;
            const counterpart =
              dashboardMode === 'owner' ? thread.renterName : thread.ownerName;
            const lastMsg = thread.messages[thread.messages.length - 1];
            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => setActiveThreadId(thread.id)}
                className={`w-full text-left p-4 transition-colors cursor-pointer ${
                  isSelected ? 'bg-slate-50' : 'hover:bg-slate-50/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-950 truncate">
                    {counterpart}
                  </span>
                  <span className="text-[11px] text-slate-500 shrink-0">{thread.locality}</span>
                </div>
                <p className="text-xs text-slate-700 font-medium truncate mt-0.5">
                  {thread.listingTitle}
                </p>
                {lastMsg && (
                  <p className="text-xs text-slate-500 truncate mt-1">{lastMsg.text}</p>
                )}
              </button>
            );
          })}
        </div>

        {/* Active Chat Pane */}
        <div className="md:col-span-8 flex flex-col">
          {selectedThread && (
            <>
              <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-950 truncate">
                    {dashboardMode === 'owner'
                      ? selectedThread.renterName
                      : selectedThread.ownerName}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {selectedThread.listingTitle} · {selectedThread.locality}
                  </p>
                </div>
              </div>

              <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[340px] bg-[#F8FAFC]">
                {selectedThread.messages.map((msg) => {
                  const isMine = msg.senderRole === dashboardMode;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[82%] rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                          isMine
                            ? 'bg-[#0A2540] text-white'
                            : 'bg-white border border-slate-200 text-slate-800'
                        }`}
                      >
                        <p>{msg.text}</p>
                      </div>
                      <span className="text-[11px] text-slate-400 mt-1 px-1">
                        {msg.senderName}
                      </span>
                    </div>
                  );
                })}
              </div>

              <form
                onSubmit={handleSendReply}
                className="p-3.5 border-t border-slate-200 bg-white flex items-center gap-2"
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a reply..."
                  aria-label="Write a message reply"
                  className="flex-1 px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B5FFF]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0B5FFF] hover:bg-[#0847C4] rounded-lg transition-colors cursor-pointer shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    );
  };

  const renderProfileSection = () => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleProfileSave}
        className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 space-y-4"
      >
        <div>
          <h3 className="font-display text-base font-bold text-slate-950">Account & Vehicle Profile</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Member since {currentUser.joinedDate} · {currentUser.email}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-name" className="block text-xs font-medium text-slate-700 mb-1">
              Full Name
            </label>
            <input
              id="prof-name"
              type="text"
              value={profName}
              onChange={(e) => setProfName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B5FFF]"
            />
          </div>
          <div>
            <label htmlFor="prof-phone" className="block text-xs font-medium text-slate-700 mb-1">
              Mobile Number
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={profPhone}
              onChange={(e) => setProfPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B5FFF]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="prof-loc" className="block text-xs font-medium text-slate-700 mb-1">
              Preferred Chennai Locality
            </label>
            <select
              id="prof-loc"
              value={profLocality}
              onChange={(e) => setProfLocality(e.target.value as ChennaiLocality)}
              className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B5FFF]"
            >
              {CHENNAI_LOCALITIES.map((loc) => (
                <option key={loc.name} value={loc.name}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="prof-car" className="block text-xs font-medium text-slate-700 mb-1">
              Vehicle Model
            </label>
            <input
              id="prof-car"
              type="text"
              value={profVehicleModel}
              onChange={(e) => setProfVehicleModel(e.target.value)}
              placeholder="e.g. Hyundai Creta"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B5FFF]"
            />
          </div>
          <div>
            <label htmlFor="prof-reg" className="block text-xs font-medium text-slate-700 mb-1">
              TN Registration No.
            </label>
            <input
              id="prof-reg"
              type="text"
              value={profVehicleNum}
              onChange={(e) => setProfVehicleNum(e.target.value)}
              placeholder="TN 01 AB 1234"
              className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B5FFF]"
            />
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between gap-4">
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#0B5FFF] hover:bg-[#0847C4] rounded-lg transition-colors cursor-pointer"
          >
            Save Profile
          </button>
          {profileSavedNotice && (
            <span className="text-xs font-medium text-emerald-700">Profile updated locally.</span>
          )}
        </div>
      </form>

      <div className="lg:col-span-5 space-y-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h4 className="font-display text-sm font-semibold text-slate-950">
            Payments & KYC Integration Readiness
          </h4>
          <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
            This MVP stores profiles, enquiries, and demo booking requests locally in your browser.
            Automated monthly UPI/Razorpay autopay, Aadhaar KYC verification, and SMS alerts are
            architected for backend activation without charging real payments here.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-900">Reset Demonstration State</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Restore the default Chennai listings, enquiries, and inbox threads.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetDemoData}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-64px)] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Workspace Header + Role Switcher (Placed in workspace toolbar, never Top Bar) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <p className="text-xs text-slate-500">
              Dashboard · {currentUser.name} ({currentUser.preferredLocality}, Chennai)
            </p>
            <h1 className="font-display text-2xl font-bold text-slate-950 mt-0.5">
              {dashboardMode === 'owner' ? 'Parking Owner Dashboard' : 'Car Renter Dashboard'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Explicit Renter vs Owner Dashboard Switcher */}
            <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setDashboardMode('renter')}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  dashboardMode === 'renter'
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                Car Renter View
              </button>
              <button
                type="button"
                onClick={() => setDashboardMode('owner')}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  dashboardMode === 'owner'
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                Parking Owner View
              </button>
            </div>

            {dashboardMode === 'owner' && (
              <button
                type="button"
                onClick={onGoToListSpace}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0B5FFF] hover:bg-[#0847C4] rounded-lg whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                List New Space
              </button>
            )}

            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-400 rounded-lg whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Summary Metrics Strip (Single-Elevation Hairline Grid) */}
        {dashboardMode === 'renter' ? (
          <div className="bg-white rounded-xl border border-slate-200 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-slate-200">
            <div className="p-4 sm:p-5">
              <p className="text-xs text-slate-500">Saved Spaces</p>
              <p className="font-mono text-2xl font-bold text-slate-950 tabular-nums mt-1">
                {savedListings.length}
              </p>
            </div>
            <div className="p-4 sm:p-5">
              <p className="text-xs text-slate-500">Booking Requests</p>
              <p className="font-mono text-2xl font-bold text-slate-950 tabular-nums mt-1">
                {renterRequests.length}
              </p>
            </div>
            <div className="p-4 sm:p-5">
              <p className="text-xs text-slate-500">Approved Bays</p>
              <p className="font-mono text-2xl font-bold text-emerald-700 tabular-nums mt-1">
                {renterRequests.filter((r) => r.status === 'approved').length}
              </p>
            </div>
            <div className="p-4 sm:p-5">
              <p className="text-xs text-slate-500">Active Conversations</p>
              <p className="font-mono text-2xl font-bold text-slate-950 tabular-nums mt-1">
                {relevantThreads.length}
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-slate-200">
            <div className="p-4 sm:p-5">
              <p className="text-xs text-slate-500">Active Listings</p>
              <p className="font-mono text-2xl font-bold text-slate-950 tabular-nums mt-1">
                {activeOwnerListingsCount}
              </p>
            </div>
            <div className="p-4 sm:p-5">
              <p className="text-xs text-slate-500">Incoming Requests</p>
              <p className="font-mono text-2xl font-bold text-slate-950 tabular-nums mt-1">
                {ownerRequests.filter((r) => r.status === 'pending').length}
              </p>
            </div>
            <div className="p-4 sm:p-5">
              <p className="text-xs text-slate-500">Potential Monthly Rent</p>
              <p className="font-mono text-2xl font-bold text-slate-950 tabular-nums mt-1">
                {formatInr(potentialMonthlyEarnings)}
              </p>
            </div>
            <div className="p-4 sm:p-5">
              <p className="text-xs text-slate-500">Renter Messages</p>
              <p className="font-mono text-2xl font-bold text-slate-950 tabular-nums mt-1">
                {relevantThreads.length}
              </p>
            </div>
          </div>
        )}

        {/* Section Tabs */}
        <div className="border-b border-slate-200 flex items-center gap-6 overflow-x-auto">
          {(dashboardMode === 'renter'
            ? ([
                { id: 'saved', label: `Saved Spaces (${savedListings.length})` },
                { id: 'requests', label: `Booking Requests (${renterRequests.length})` },
                { id: 'messages', label: `Messages (${relevantThreads.length})` },
                { id: 'profile', label: 'Profile' },
              ] as const)
            : ([
                { id: 'listings', label: `My Listings (${myListings.length})` },
                { id: 'requests', label: `Incoming Requests (${ownerRequests.length})` },
                { id: 'messages', label: `Messages (${relevantThreads.length})` },
                { id: 'profile', label: 'Owner Profile' },
              ] as const)
          ).map((tab) => {
            const isActive =
              dashboardMode === 'renter' ? renterTab === tab.id : ownerTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (dashboardMode === 'renter') {
                    setRenterTab(tab.id as RenterTab);
                  } else {
                    setOwnerTab(tab.id as OwnerTab);
                  }
                }}
                className={`pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-[#0B5FFF] text-slate-950'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* RENTER DASHBOARD CONTENT */}
        {dashboardMode === 'renter' && (
          <div>
            {renterTab === 'saved' &&
              (savedListings.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
                  <Heart className="w-7 h-7 text-slate-400 mx-auto mb-3" />
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    No saved parking spaces yet
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Tap the heart icon on any Chennai parking bay to compare options side by side.
                  </p>
                  <button
                    type="button"
                    onClick={onGoToSearch}
                    className="mt-5 px-4 py-2 text-xs font-medium text-white bg-[#0B5FFF] rounded-lg cursor-pointer"
                  >
                    Explore Chennai Parking
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {savedListings.map((listing) => (
                    <ListingCard
                      key={listing.id}
                      listing={listing}
                      isSaved={true}
                      onToggleSave={onToggleSave}
                      onSelect={onSelectListing}
                    />
                  ))}
                </div>
              ))}

            {renterTab === 'requests' &&
              (renterRequests.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    No booking requests submitted yet
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Inspect any parking bay and submit a monthly booking request to track it here.
                  </p>
                  <button
                    type="button"
                    onClick={onGoToSearch}
                    className="mt-5 px-4 py-2 text-xs font-medium text-white bg-[#0B5FFF] rounded-lg cursor-pointer"
                  >
                    Find Parking in Chennai
                  </button>
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200">
                  {renterRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                          <span className="font-medium text-slate-700">{req.locality}</span>
                          <span>·</span>
                          <span>Owner: {req.ownerName}</span>
                          <span>·</span>
                          <span className={`font-semibold ${STATUS_LABELS[req.status].className}`}>
                            {STATUS_LABELS[req.status].text}
                          </span>
                        </div>
                        <h3 className="font-display text-base font-semibold text-slate-950">
                          {req.listingTitle}
                        </h3>
                        <p className="text-xs text-slate-600 tabular-nums">
                          {req.vehicleModel} ({req.vehicleType}) · Move-in {req.startDate} ·{' '}
                          {req.durationMonths} months · Rent {formatInr(req.monthlyRentInr)}/mo
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Simulated reservation request — no real payment processed.
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {req.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => onUpdateBookingStatus(req.id, 'cancelled')}
                            className="px-3.5 py-2 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
                          >
                            Cancel Request
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ))}

            {renterTab === 'messages' && renderMessagesSection()}
            {renterTab === 'profile' && renderProfileSection()}
          </div>
        )}

        {/* OWNER DASHBOARD CONTENT */}
        {dashboardMode === 'owner' && (
          <div>
            {ownerTab === 'listings' &&
              (myListings.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    You haven’t listed any parking spaces yet
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Publish your unused residential stilt, villa carport, or commercial bay to start
                    receiving monthly enquiries in Chennai.
                  </p>
                  <button
                    type="button"
                    onClick={onGoToListSpace}
                    className="mt-5 px-4 py-2 text-xs font-medium text-white bg-[#0B5FFF] rounded-lg cursor-pointer"
                  >
                    List Your First Parking Space
                  </button>
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200">
                  {myListings.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-4 min-w-0">
                        <div className="w-24 h-20 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                          <SafeImage src={item.imageUrl} alt={item.title} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                            <span className="font-medium text-slate-700">{item.locality}</span>
                            <span>·</span>
                            <span className="font-mono tabular-nums">{item.pinCode}</span>
                            <span>·</span>
                            <span
                              className={`font-semibold ${
                                item.status === 'active' ? 'text-emerald-700' : 'text-amber-700'
                              }`}
                            >
                              {item.status === 'active' ? 'Active in Search' : 'Deactivated / Paused'}
                            </span>
                          </div>
                          <h3 className="font-display text-base font-semibold text-slate-950 truncate mt-0.5">
                            {item.title}
                          </h3>
                          <p className="text-xs text-slate-600 mt-1 tabular-nums">
                            <span className="font-mono font-semibold text-slate-900">
                              {formatInr(item.monthlyRentInr)}/mo
                            </span>{' '}
                            · Deposit {formatInr(item.securityDepositInr)} ·{' '}
                            {item.dimensions.lengthFt} × {item.dimensions.widthFt} ft
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onEditListing(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-400 rounded-lg cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleListingStatus(item.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-400 rounded-lg cursor-pointer"
                        >
                          {item.status === 'active' ? (
                            <>
                              <PauseCircle className="w-3.5 h-3.5" />
                              Deactivate
                            </>
                          ) : (
                            <>
                              <PlayCircle className="w-3.5 h-3.5" />
                              Activate
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteListing(item.id)}
                          aria-label={`Delete ${item.title}`}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ))}

            {ownerTab === 'requests' &&
              (ownerRequests.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    No incoming booking requests right now
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Renter requests for your active Chennai bays will show up here for approval.
                  </p>
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200">
                  {ownerRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-slate-900">{req.renterName}</span>
                          <span>·</span>
                          <span className="font-mono">{req.renterPhone}</span>
                          <span>·</span>
                          <span className={`font-semibold ${STATUS_LABELS[req.status].className}`}>
                            {STATUS_LABELS[req.status].text}
                          </span>
                        </div>
                        <h3 className="font-display text-base font-semibold text-slate-950">
                          {req.listingTitle}
                        </h3>
                        <p className="text-xs text-slate-600 tabular-nums">
                          Vehicle: {req.vehicleModel} ({req.vehicleType}) · Move-in {req.startDate}{' '}
                          · {req.durationMonths} months · {formatInr(req.monthlyRentInr)}/mo
                        </p>
                        {req.note && (
                          <p className="text-xs text-slate-500 italic">“{req.note}”</p>
                        )}
                      </div>

                      {req.status === 'pending' && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onUpdateBookingStatus(req.id, 'approved')}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateBookingStatus(req.id, 'declined')}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ))}

            {ownerTab === 'messages' && renderMessagesSection()}
            {ownerTab === 'profile' && renderProfileSection()}
          </div>
        )}
      </div>
    </div>
  );
}
