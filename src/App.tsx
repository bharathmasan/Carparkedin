import { useEffect, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { DashboardView } from './components/DashboardView';
import { HomeView } from './components/HomeView';
import { ListingDetailModal } from './components/ListingDetailModal';
import { ListSpaceView } from './components/ListSpaceView';
import { Navbar } from './components/Navbar';
import { SearchView } from './components/SearchView';
import {
  DEFAULT_DEMO_USER,
  INITIAL_BOOKING_REQUESTS,
  INITIAL_CHENNAI_LISTINGS,
  INITIAL_MESSAGE_THREADS,
} from './data/chennaiListings';
import { storageService } from './services/storageService';
import {
  AppPage,
  BookingRequest,
  BookingRequestStatus,
  ChennaiLocality,
  MessageThread,
  ParkingListing,
  SearchFilters,
  UserProfile,
  UserRole,
} from './types/parking';

const DEFAULT_FILTERS: SearchFilters = {
  query: '',
  locality: 'All',
  maxRentInr: 7000,
  vehicleType: 'All',
  covered: false,
  cctv: false,
  gatedSecurity: false,
  access24x7: false,
  evCharging: false,
  sortBy: 'recommended',
};

export default function App() {
  const [activePage, setActivePage] = useState<AppPage>('home');
  const [listings, setListings] = useState<ParkingListing[]>(() => storageService.getListings());
  const [savedIds, setSavedIds] = useState<string[]>(() => storageService.getSavedIds());
  const [bookingRequests, setBookingRequests] = useState<BookingRequest[]>(() =>
    storageService.getBookingRequests()
  );
  const [messageThreads, setMessageThreads] = useState<MessageThread[]>(() =>
    storageService.getMessageThreads()
  );
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() =>
    storageService.getCurrentUser()
  );

  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  const [selectedListing, setSelectedListing] = useState<ParkingListing | null>(null);
  const [editingListing, setEditingListing] = useState<ParkingListing | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalRole, setAuthModalRole] = useState<UserRole>('renter');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Persist changes to local storage adapter
  useEffect(() => {
    storageService.saveListings(listings);
  }, [listings]);

  useEffect(() => {
    storageService.saveSavedIds(savedIds);
  }, [savedIds]);

  useEffect(() => {
    storageService.saveBookingRequests(bookingRequests);
  }, [bookingRequests]);

  useEffect(() => {
    storageService.saveMessageThreads(messageThreads);
  }, [messageThreads]);

  useEffect(() => {
    storageService.saveCurrentUser(currentUser);
  }, [currentUser]);

  // Close open modals on Escape key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedListing(null);
        setAuthModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3400);
  };

  const handleNavigate = (page: AppPage, sectionId?: string) => {
    if (page !== 'list-space') {
      setEditingListing(null);
    }
    setActivePage(page);
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSearchFromHome = (query: string, locality: ChennaiLocality | 'All' = 'All') => {
    setFilters({
      ...DEFAULT_FILTERS,
      query,
      locality,
    });
    handleNavigate('search');
  };

  const handleToggleSave = (listingId: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(listingId);
      const next = exists ? prev.filter((id) => id !== listingId) : [...prev, listingId];
      showToast(exists ? 'Removed from saved spaces' : 'Saved to your Dashboard');
      return next;
    });
  };

  const handleCreateBooking = (
    payload: Omit<BookingRequest, 'id' | 'createdAt' | 'status' | 'isSimulated'>
  ) => {
    const nextRequest: BookingRequest = {
      ...payload,
      id: `req-${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
      isSimulated: true,
    };
    setBookingRequests((prev) => [nextRequest, ...prev]);
    showToast('Simulated booking request sent to owner.');
  };

  const handleSendListingMessage = (listing: ParkingListing, text: string) => {
    if (!currentUser) return;
    const now = new Date().toISOString();
    setMessageThreads((prev) => {
      const existing = prev.find(
        (t) => t.listingId === listing.id && t.renterId === currentUser.id
      );
      if (existing) {
        return prev.map((t) =>
          t.id === existing.id
            ? {
                ...t,
                updatedAt: now,
                messages: [
                  ...t.messages,
                  {
                    id: `m-${Date.now()}`,
                    senderId: currentUser.id,
                    senderName: currentUser.name,
                    senderRole: 'renter',
                    text,
                    timestamp: now,
                  },
                ],
              }
            : t
        );
      }
      const created: MessageThread = {
        id: `thread-${Date.now()}`,
        listingId: listing.id,
        listingTitle: listing.title,
        locality: listing.locality,
        renterId: currentUser.id,
        renterName: currentUser.name,
        ownerId: listing.ownerId,
        ownerName: listing.ownerName,
        updatedAt: now,
        messages: [
          {
            id: `m-${Date.now()}`,
            senderId: currentUser.id,
            senderName: currentUser.name,
            senderRole: 'renter',
            text,
            timestamp: now,
          },
        ],
      };
      return [created, ...prev];
    });
    showToast('Enquiry sent. Check Dashboard → Messages.');
  };

  const handleReplyMessage = (threadId: string, text: string, role: UserRole) => {
    if (!currentUser) return;
    const now = new Date().toISOString();
    setMessageThreads((prev) =>
      prev.map((thread) =>
        thread.id === threadId
          ? {
              ...thread,
              updatedAt: now,
              messages: [
                ...thread.messages,
                {
                  id: `m-${Date.now()}`,
                  senderId: currentUser.id,
                  senderName: currentUser.name,
                  senderRole: role,
                  text,
                  timestamp: now,
                },
              ],
            }
          : thread
      )
    );
  };

  const handleSaveListing = (listing: ParkingListing, isEdit: boolean) => {
    setListings((prev) =>
      isEdit ? prev.map((item) => (item.id === listing.id ? listing : item)) : [listing, ...prev]
    );
    if (isEdit) {
      setEditingListing(null);
      showToast('Parking listing updated.');
    } else {
      showToast('New Chennai parking space published.');
    }
  };

  const handleToggleListingStatus = (listingId: string) => {
    setListings((prev) =>
      prev.map((item) => {
        if (item.id !== listingId) return item;
        const nextStatus = item.status === 'active' ? 'paused' : 'active';
        showToast(
          nextStatus === 'active'
            ? 'Listing reactivated in Chennai search.'
            : 'Listing deactivated and hidden from search.'
        );
        return { ...item, status: nextStatus };
      })
    );
  };

  const handleDeleteListing = (listingId: string) => {
    setListings((prev) => prev.filter((item) => item.id !== listingId));
    setSavedIds((prev) => prev.filter((id) => id !== listingId));
    showToast('Listing removed.');
  };

  const handleUpdateBookingStatus = (requestId: string, status: BookingRequestStatus) => {
    setBookingRequests((prev) =>
      prev.map((req) => (req.id === requestId ? { ...req, status } : req))
    );
    showToast(`Request marked as ${status}.`);
  };

  const handleResetDemoData = () => {
    storageService.resetDemoData();
    setListings(INITIAL_CHENNAI_LISTINGS);
    setSavedIds(['cpk-chn-002', 'cpk-chn-003']);
    setBookingRequests(INITIAL_BOOKING_REQUESTS);
    setMessageThreads(INITIAL_MESSAGE_THREADS);
    setCurrentUser(DEFAULT_DEMO_USER);
    setFilters(DEFAULT_FILTERS);
    showToast('Chennai demonstration data restored.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        currentUser={currentUser}
        onOpenAuth={() => {
          setAuthModalRole('renter');
          setAuthModalOpen(true);
        }}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <HomeView
            listings={listings}
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onSelectListing={setSelectedListing}
            onSearchSubmit={handleSearchFromHome}
            onGoToListSpace={() => handleNavigate('list-space')}
          />
        )}

        {activePage === 'search' && (
          <SearchView
            listings={listings}
            savedIds={savedIds}
            filters={filters}
            onUpdateFilters={setFilters}
            onResetFilters={() => setFilters(DEFAULT_FILTERS)}
            onToggleSave={handleToggleSave}
            onSelectListing={setSelectedListing}
          />
        )}

        {activePage === 'list-space' && (
          <ListSpaceView
            currentUser={currentUser}
            editingListing={editingListing}
            onOpenOwnerAuth={() => {
              setAuthModalRole('owner');
              setAuthModalOpen(true);
            }}
            onSaveListing={handleSaveListing}
            onCancelEdit={() => {
              setEditingListing(null);
              handleNavigate('dashboard');
            }}
            onGoToOwnerDashboard={() => handleNavigate('dashboard')}
          />
        )}

        {activePage === 'dashboard' && (
          <DashboardView
            currentUser={currentUser}
            listings={listings}
            savedIds={savedIds}
            bookingRequests={bookingRequests}
            messageThreads={messageThreads}
            onOpenAuth={() => {
              setAuthModalRole('renter');
              setAuthModalOpen(true);
            }}
            onSignOut={() => {
              setCurrentUser(null);
              showToast('Signed out of local session.');
            }}
            onUpdateProfile={(updated) => setCurrentUser(updated)}
            onToggleSave={handleToggleSave}
            onSelectListing={setSelectedListing}
            onGoToSearch={() => handleNavigate('search')}
            onGoToListSpace={() => {
              setEditingListing(null);
              handleNavigate('list-space');
            }}
            onEditListing={(listing) => {
              setEditingListing(listing);
              handleNavigate('list-space');
            }}
            onToggleListingStatus={handleToggleListingStatus}
            onDeleteListing={handleDeleteListing}
            onUpdateBookingStatus={handleUpdateBookingStatus}
            onReplyMessage={handleReplyMessage}
            onResetDemoData={handleResetDemoData}
          />
        )}
      </main>

      {/* Modals */}
      <ListingDetailModal
        listing={selectedListing}
        isSaved={selectedListing ? savedIds.includes(selectedListing.id) : false}
        currentUser={currentUser}
        onClose={() => setSelectedListing(null)}
        onToggleSave={handleToggleSave}
        onRequireAuth={() => {
          setSelectedListing(null);
          setAuthModalRole('renter');
          setAuthModalOpen(true);
        }}
        onCreateBooking={handleCreateBooking}
        onSendMessage={handleSendListingMessage}
      />

      <AuthModal
        isOpen={authModalOpen}
        initialRole={authModalRole}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(user) => {
          setCurrentUser(user);
          showToast(`Signed in as ${user.name}`);
        }}
      />

      {/* Subtle Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#0A2540] text-white text-xs font-medium px-4 py-3 rounded-lg shadow-lg border border-white/10"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
