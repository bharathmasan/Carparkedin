import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, ImagePlus, Upload } from 'lucide-react';
import { CHENNAI_IMAGES, CHENNAI_LOCALITIES } from '../data/chennaiListings';
import { formatInr } from '../services/storageService';
import {
  ChennaiLocality,
  ParkingListing,
  ParkingStructureType,
  UserProfile,
  VehicleType,
} from '../types/parking';
import { SafeImage } from './SafeImage';

interface ListSpaceViewProps {
  currentUser: UserProfile | null;
  editingListing: ParkingListing | null;
  onOpenOwnerAuth: () => void;
  onSaveListing: (listing: ParkingListing, isEdit: boolean) => void;
  onCancelEdit: () => void;
  onGoToOwnerDashboard: () => void;
}

const SAMPLE_PHOTOS = [
  { label: 'Basement Bay', url: CHENNAI_IMAGES.annaNagar },
  { label: 'Villa Carport', url: CHENNAI_IMAGES.adyar },
  { label: 'EV Tech Bay', url: CHENNAI_IMAGES.omrEv },
  { label: 'Canopy Compound', url: CHENNAI_IMAGES.tnagar },
  { label: 'Apartment Stilt', url: CHENNAI_IMAGES.velachery },
];

const STRUCTURE_TYPES: ParkingStructureType[] = [
  'Covered Stilt',
  'Covered Basement',
  'Private Carport',
  'Open Gated',
];

const ALL_VEHICLE_TYPES: VehicleType[] = ['Hatchback', 'Sedan', 'SUV', 'EV'];

export function ListSpaceView({
  currentUser,
  editingListing,
  onOpenOwnerAuth,
  onSaveListing,
  onCancelEdit,
  onGoToOwnerDashboard,
}: ListSpaceViewProps) {
  const [title, setTitle] = useState('');
  const [locality, setLocality] = useState<ChennaiLocality>('Anna Nagar');
  const [pinCode, setPinCode] = useState('600040');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [structureType, setStructureType] = useState<ParkingStructureType>('Covered Stilt');
  const [lengthFt, setLengthFt] = useState(16.5);
  const [widthFt, setWidthFt] = useState(9.0);
  const [clearanceFt, setClearanceFt] = useState(8.0);
  const [monthlyRentInr, setMonthlyRentInr] = useState(3600);
  const [securityDepositInr, setSecurityDepositInr] = useState(5000);
  const [availableFrom, setAvailableFrom] = useState('Immediate');
  const [availableSlots, setAvailableSlots] = useState(1);
  const [accessTimings, setAccessTimings] = useState('24/7 Gated Access');
  const [vehicleTypes, setVehicleTypes] = useState<VehicleType[]>(['Hatchback', 'Sedan', 'SUV']);
  const [covered, setCovered] = useState(true);
  const [cctv, setCctv] = useState(true);
  const [gatedSecurity, setGatedSecurity] = useState(true);
  const [access24x7, setAccess24x7] = useState(true);
  const [evCharging, setEvCharging] = useState(false);
  const [securityGuard, setSecurityGuard] = useState(true);
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState<string>(CHENNAI_IMAGES.velachery);
  const [error, setError] = useState('');
  const [submittedTitle, setSubmittedTitle] = useState<string | null>(null);

  useEffect(() => {
    if (editingListing) {
      setTitle(editingListing.title);
      setLocality(editingListing.locality);
      setPinCode(editingListing.pinCode);
      setAddress(editingListing.address);
      setLandmark(editingListing.landmark);
      setStructureType(editingListing.structureType);
      setLengthFt(editingListing.dimensions.lengthFt);
      setWidthFt(editingListing.dimensions.widthFt);
      setClearanceFt(editingListing.dimensions.clearanceFt || 8);
      setMonthlyRentInr(editingListing.monthlyRentInr);
      setSecurityDepositInr(editingListing.securityDepositInr);
      setAvailableFrom(editingListing.availableFrom);
      setAvailableSlots(editingListing.availableSlots);
      setAccessTimings(editingListing.accessTimings);
      setVehicleTypes(editingListing.vehicleTypes);
      setCovered(editingListing.facilities.covered);
      setCctv(editingListing.facilities.cctv);
      setGatedSecurity(editingListing.facilities.gatedSecurity);
      setAccess24x7(editingListing.facilities.access24x7);
      setEvCharging(editingListing.facilities.evCharging);
      setSecurityGuard(editingListing.facilities.securityGuard);
      setDescription(editingListing.description);
      setImageUrl(editingListing.imageUrl);
      setSubmittedTitle(null);
    }
  }, [editingListing]);

  const handleLocalityChange = (nextLoc: ChennaiLocality) => {
    setLocality(nextLoc);
    const meta = CHENNAI_LOCALITIES.find((l) => l.name === nextLoc);
    if (meta) {
      setPinCode(meta.pinCode);
    }
  };

  const toggleVehicle = (vt: VehicleType) => {
    setVehicleTypes((prev) =>
      prev.includes(vt) ? (prev.length > 1 ? prev.filter((item) => item !== vt) : prev) : [...prev, vt]
    );
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
        setError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!currentUser) {
      onOpenOwnerAuth();
      return;
    }

    if (title.trim().length < 6) {
      setError('Please provide a descriptive title (at least 6 characters).');
      return;
    }
    if (address.trim().length < 8) {
      setError('Please enter the street address or apartment building name.');
      return;
    }
    if (monthlyRentInr < 500 || monthlyRentInr > 50000) {
      setError('Please enter a realistic monthly rent in INR (₹500 – ₹50,000).');
      return;
    }

    const locMeta = CHENNAI_LOCALITIES.find((l) => l.name === locality);
    const jitterLat = (Math.random() - 0.5) * 0.008;
    const jitterLng = (Math.random() - 0.5) * 0.008;

    const payload: ParkingListing = {
      id: editingListing ? editingListing.id : `cpk-user-${Date.now()}`,
      title: title.trim(),
      locality,
      pinCode: pinCode.trim() || locMeta?.pinCode || '600001',
      address: address.trim(),
      landmark: landmark.trim() || `Near ${locality} Main Road`,
      coordinates: editingListing
        ? editingListing.coordinates
        : {
            lat: Number(((locMeta?.coordinates.lat || 13.04) + jitterLat).toFixed(4)),
            lng: Number(((locMeta?.coordinates.lng || 80.22) + jitterLng).toFixed(4)),
          },
      monthlyRentInr: Number(monthlyRentInr),
      securityDepositInr: Number(securityDepositInr),
      structureType,
      vehicleTypes,
      dimensions: {
        lengthFt: Number(lengthFt),
        widthFt: Number(widthFt),
        clearanceFt: covered ? Number(clearanceFt) : undefined,
      },
      facilities: {
        covered: structureType !== 'Open Gated' ? covered : false,
        cctv,
        gatedSecurity,
        access24x7,
        evCharging,
        securityGuard,
      },
      accessTimings: accessTimings.trim() || (access24x7 ? '24/7 Access' : '6:00 AM – 11:00 PM'),
      availableFrom: availableFrom.trim() || 'Immediate',
      availableSlots: Number(availableSlots) || 1,
      description:
        description.trim() ||
        `Clean ${structureType.toLowerCase()} monthly parking bay in ${locality}, Chennai.`,
      imageUrl,
      ownerId: currentUser.id,
      ownerName: currentUser.name,
      ownerRoleLabel: 'Verified Space Owner',
      ownerResponseTime: 'Typically responds within 2 hrs',
      status: editingListing ? editingListing.status : 'active',
      isDemo: false,
      featured: false,
      createdAt: editingListing ? editingListing.createdAt : new Date().toISOString(),
    };

    onSaveListing(payload, Boolean(editingListing));
    setSubmittedTitle(payload.title);
  };

  if (!currentUser) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center">
          <p className="text-xs font-medium text-[#0B5FFF]">Parking Space Owner Portal</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 mt-2">
            Register or sign in to list your Chennai parking space
          </h1>
          <p className="text-sm text-slate-600 mt-3 max-w-lg mx-auto leading-relaxed">
            Create an owner profile to publish unused apartment stilts, villa carports, or
            commercial compound bays, upload photos, and manage monthly renter enquiries.
          </p>
          <div className="mt-7 flex justify-center">
            <button
              type="button"
              onClick={onOpenOwnerAuth}
              className="px-6 py-3 text-sm font-medium text-white bg-[#0B5FFF] hover:bg-[#0847C4] rounded-lg transition-colors cursor-pointer"
            >
              Sign In / Register as Owner
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-64px)] py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#0B5FFF]">
              {editingListing ? 'Edit Existing Listing' : 'Publish a Parking Space in Chennai'}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight mt-1">
              {editingListing ? 'Update parking bay details' : 'List your unused parking space'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Publishing as <span className="font-medium text-slate-900">{currentUser.name}</span> ·
              Listings appear immediately in Chennai Search & your Owner Dashboard.
            </p>
          </div>
          {editingListing && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:border-slate-900 cursor-pointer self-start sm:self-auto"
            >
              Cancel Edit
            </button>
          )}
        </div>

        {submittedTitle && (
          <div className="mb-8 bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-emerald-950">
                  {editingListing ? 'Listing updated:' : 'Listing published:'} {submittedTitle}
                </p>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Your bay is now searchable on the Chennai map and manageable from your Owner
                  Dashboard.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onGoToOwnerDashboard}
              className="px-4 py-2 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              Manage in Dashboard
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form Column */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 sm:p-8 space-y-8"
          >
            {/* Section 1: Photos */}
            <section className="space-y-4">
              <div>
                <h2 className="font-display text-base font-bold text-slate-950">
                  01. Parking Bay Photograph
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Upload a clear daylight photo of the bay and entry gate, or pick a reference photo
                  to test quickly.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 items-start">
                <label className="w-full sm:w-56 aspect-[4/3] rounded-xl border-2 border-dashed border-slate-300 hover:border-[#0B5FFF] bg-slate-50 flex flex-col items-center justify-center p-4 text-center cursor-pointer transition-colors">
                  <Upload className="w-5 h-5 text-slate-500 mb-2" />
                  <span className="text-xs font-medium text-slate-800">Upload Photo</span>
                  <span className="text-[11px] text-slate-500 mt-0.5">JPG, PNG, WebP</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>

                <div className="flex-1 space-y-2.5 w-full">
                  <p className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                    <ImagePlus className="w-3.5 h-3.5" />
                    Quick sample Chennai bay photos:
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {SAMPLE_PHOTOS.map((sample) => (
                      <button
                        key={sample.label}
                        type="button"
                        onClick={() => setImageUrl(sample.url)}
                        className={`rounded-lg overflow-hidden border-2 transition-all text-left cursor-pointer ${
                          imageUrl === sample.url
                            ? 'border-[#0B5FFF] ring-2 ring-[#0B5FFF]/20'
                            : 'border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        <div className="aspect-[4/3] bg-slate-100">
                          <SafeImage src={sample.url} alt={sample.label} />
                        </div>
                        <span className="block text-[10px] font-medium text-slate-700 px-1.5 py-1 truncate">
                          {sample.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Location & Address */}
            <section className="pt-6 border-t border-slate-200 space-y-4">
              <h2 className="font-display text-base font-bold text-slate-950">
                02. Location & Chennai Address
              </h2>

              <div>
                <label htmlFor="list-title" className="block text-xs font-medium text-slate-700 mb-1">
                  Listing headline
                </label>
                <input
                  id="list-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Covered Stilt Car Bay near Anna Nagar Tower Metro"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]/20 focus:border-[#0B5FFF]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="list-locality"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Chennai Locality
                  </label>
                  <select
                    id="list-locality"
                    value={locality}
                    onChange={(e) => handleLocalityChange(e.target.value as ChennaiLocality)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]/20 focus:border-[#0B5FFF]"
                  >
                    {CHENNAI_LOCALITIES.map((loc) => (
                      <option key={loc.name} value={loc.name}>
                        {loc.name} — {loc.zone}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="list-pin" className="block text-xs font-medium text-slate-700 mb-1">
                    PIN Code
                  </label>
                  <input
                    id="list-pin"
                    type="text"
                    maxLength={6}
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    placeholder="600040"
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]/20 focus:border-[#0B5FFF]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="list-address"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Street address & apartment / compound name
                </label>
                <input
                  id="list-address"
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="No. 22, 6th Cross Street, Shanthi Colony, Anna Nagar, Chennai"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]/20 focus:border-[#0B5FFF]"
                />
              </div>

              <div>
                <label
                  htmlFor="list-landmark"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Nearby landmark
                </label>
                <input
                  id="list-landmark"
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="e.g. 300 m from VR Chennai / Phoenix Marketcity"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]/20 focus:border-[#0B5FFF]"
                />
              </div>
            </section>

            {/* Section 3: Dimensions, Pricing & Availability */}
            <section className="pt-6 border-t border-slate-200 space-y-4">
              <h2 className="font-display text-base font-bold text-slate-950">
                03. Bay Dimensions, Monthly Rent & Deposit
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label
                    htmlFor="list-rent"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Monthly rent (₹)
                  </label>
                  <input
                    id="list-rent"
                    type="number"
                    min={500}
                    step={100}
                    value={monthlyRentInr}
                    onChange={(e) => setMonthlyRentInr(Number(e.target.value))}
                    className="w-full px-3 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B5FFF]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="list-deposit"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Security deposit (₹)
                  </label>
                  <input
                    id="list-deposit"
                    type="number"
                    min={0}
                    step={500}
                    value={securityDepositInr}
                    onChange={(e) => setSecurityDepositInr(Number(e.target.value))}
                    className="w-full px-3 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B5FFF]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="list-avail"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Available from
                  </label>
                  <input
                    id="list-avail"
                    type="text"
                    value={availableFrom}
                    onChange={(e) => setAvailableFrom(e.target.value)}
                    placeholder="Immediate"
                    className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B5FFF]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="list-slots"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Available bays
                  </label>
                  <input
                    id="list-slots"
                    type="number"
                    min={1}
                    max={20}
                    value={availableSlots}
                    onChange={(e) => setAvailableSlots(Number(e.target.value))}
                    className="w-full px-3 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B5FFF]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="list-len"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Length (ft)
                  </label>
                  <input
                    id="list-len"
                    type="number"
                    step={0.5}
                    min={10}
                    max={30}
                    value={lengthFt}
                    onChange={(e) => setLengthFt(Number(e.target.value))}
                    className="w-full px-3 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B5FFF]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="list-wid"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Width (ft)
                  </label>
                  <input
                    id="list-wid"
                    type="number"
                    step={0.5}
                    min={6}
                    max={20}
                    value={widthFt}
                    onChange={(e) => setWidthFt(Number(e.target.value))}
                    className="w-full px-3 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B5FFF]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="list-clr"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Height clearance (ft)
                  </label>
                  <input
                    id="list-clr"
                    type="number"
                    step={0.5}
                    min={6}
                    max={15}
                    value={clearanceFt}
                    disabled={structureType === 'Open Gated'}
                    onChange={(e) => setClearanceFt(Number(e.target.value))}
                    className="w-full px-3 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:border-[#0B5FFF]"
                  />
                </div>
              </div>
            </section>

            {/* Section 4: Structure, Security & Access */}
            <section className="pt-6 border-t border-slate-200 space-y-4">
              <h2 className="font-display text-base font-bold text-slate-950">
                04. Parking Type, Security Facilities & Access Timings
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {STRUCTURE_TYPES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setStructureType(st);
                      setCovered(st !== 'Open Gated');
                    }}
                    className={`py-2.5 px-3 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      structureType === st
                        ? 'bg-[#0A2540] text-white border-[#0A2540]'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div>
                <p className="text-xs font-medium text-slate-700 mb-2">Suitable vehicles</p>
                <div className="flex flex-wrap gap-2">
                  {ALL_VEHICLE_TYPES.map((vt) => (
                    <button
                      key={vt}
                      type="button"
                      aria-pressed={vehicleTypes.includes(vt)}
                      onClick={() => toggleVehicle(vt)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        vehicleTypes.includes(vt)
                          ? 'bg-[#0B5FFF]/10 text-[#0B5FFF] border-[#0B5FFF]'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      {vt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-700 mb-2">Security & amenities</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    { label: 'Covered Roof', checked: covered, set: setCovered },
                    { label: 'CCTV Cameras', checked: cctv, set: setCctv },
                    { label: 'Gated Security', checked: gatedSecurity, set: setGatedSecurity },
                    { label: '24/7 Access', checked: access24x7, set: setAccess24x7 },
                    { label: 'EV Charging Point', checked: evCharging, set: setEvCharging },
                    { label: 'Security Guard', checked: securityGuard, set: setSecurityGuard },
                  ].map((fac) => (
                    <label
                      key={fac.label}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg border border-slate-200 hover:border-slate-300 cursor-pointer text-xs font-medium text-slate-700"
                    >
                      <input
                        type="checkbox"
                        checked={fac.checked}
                        onChange={(e) => fac.set(e.target.checked)}
                        className="rounded accent-[#0B5FFF] w-4 h-4"
                      />
                      <span>{fac.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="list-timings"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Access timings & gate instructions
                </label>
                <input
                  id="list-timings"
                  type="text"
                  value={accessTimings}
                  onChange={(e) => setAccessTimings(e.target.value)}
                  placeholder="e.g. 24/7 RFID Gate Access or 6:00 AM – 11:00 PM"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B5FFF]"
                />
              </div>

              <div>
                <label
                  htmlFor="list-desc"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Description & house rules
                </label>
                <textarea
                  id="list-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe entry lane width, elevation during monsoon, security registration, or EV metering..."
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B5FFF]"
                />
              </div>
            </section>

            {error && <p className="text-sm text-rose-600 font-medium">{error}</p>}

            <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
              {editingListing && (
                <button
                  type="button"
                  onClick={onCancelEdit}
                  className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="px-6 py-2.5 text-sm font-medium text-white bg-[#0B5FFF] hover:bg-[#0847C4] rounded-lg transition-colors cursor-pointer"
              >
                {editingListing ? 'Save Listing Changes' : 'Publish Parking Space'}
              </button>
            </div>
          </form>

          {/* Live Listing Card Preview */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <p className="text-xs font-medium text-slate-500">Live Card Preview</p>
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="aspect-[4/3] bg-slate-100 relative">
                <SafeImage
                  src={imageUrl}
                  alt={title || 'Parking bay preview'}
                  fallbackTitle={`${locality} · ${structureType}`}
                />
                <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950/65 to-transparent" />
                <span className="absolute bottom-3 left-3 text-xs font-medium text-white">
                  {structureType}
                </span>
              </div>
              <div className="p-4">
                <div className="text-xs text-slate-500 flex items-center gap-1.5">
                  <span className="font-medium text-slate-700">{locality}</span>
                  <span>·</span>
                  <span className="font-mono tabular-nums">{pinCode}</span>
                  <span>·</span>
                  <span className="text-emerald-700 font-medium">{availableFrom || 'Immediate'}</span>
                </div>
                <h3 className="font-display text-base font-semibold text-slate-950 mt-1.5 leading-snug">
                  {title.trim() || `Covered Parking Bay in ${locality}`}
                </h3>
                <p className="text-xs text-slate-500 mt-1 truncate">
                  {landmark.trim() || `Near ${locality} Main Road`}
                </p>
                <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
                  {[
                    covered ? 'Covered' : 'Open Gated',
                    cctv ? 'CCTV' : null,
                    access24x7 ? '24/7 Access' : null,
                    evCharging ? 'EV Ready' : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
                <div className="mt-4 flex items-baseline justify-between">
                  <div>
                    <span className="font-mono text-lg font-bold text-slate-950 tabular-nums">
                      {formatInr(monthlyRentInr || 0)}
                    </span>
                    <span className="text-xs text-slate-500">/month</span>
                  </div>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {lengthFt} × {widthFt} ft
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4 text-xs text-slate-600 leading-relaxed">
              <p className="font-semibold text-slate-900 mb-1">Chennai Pricing Tip</p>
              Covered residential bays with CCTV in{' '}
              <span className="font-medium text-slate-800">{locality}</span> typically lease around{' '}
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {formatInr(
                  CHENNAI_LOCALITIES.find((l) => l.name === locality)?.avgMonthlyRentInr || 3200
                )}
                /mo
              </span>
              . Adding a metered 15A EV plug point increases enquiries along OMR, Guindy, and Adyar.
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
