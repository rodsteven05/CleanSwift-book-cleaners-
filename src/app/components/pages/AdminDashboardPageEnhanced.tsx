import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  getFirestore,
} from 'firebase/firestore';
import {
  BarChart3,
  Bell,
  CheckCircle2,
  Clock3,
  FileText,
  LogOut,
  MapPinned,
  ShieldCheck,
  Trash2,
  UserCog,
  Users,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../AuthContext';
import { LogoutConfirmDialog } from '../LogoutConfirmDialog';

type DashboardTab = 'overview' | 'users' | 'cleaners' | 'bookings' | 'applications' | 'analytics';

type ApplicationStatus = 'pending' | 'approved' | 'rejected';
type BookingStatus = 'pending' | 'assigned' | 'accepted' | 'rejected' | 'completed';

interface CleanerApplicationRecord {
  id: string;
  fullName?: string;
  applicantName?: string;
  name?: string;
  email?: string;
  contactNumber?: string;
  phone?: string;
  address?: string;
  locationAddress?: string;
  experience?: string;
  idReference?: string;
  idPath?: string;
  uploadedIdPath?: string;
  status?: ApplicationStatus;
  cleanerId?: string;
  applicantUid?: string | null;
  reviewedAt?: unknown;
  createdAt?: unknown;
}

interface CleanerRecord {
  id: string;
  fullName?: string;
  name?: string;
  email?: string;
  contactNumber?: string;
  phone?: string;
  address?: string;
  experience?: string;
  status?: string;
  applicationId?: string;
  createdAt?: unknown;
}

interface BookingRecord {
  id: string;
  customerName?: string;
  customerEmail?: string;
  serviceType?: string;
  dateTime?: unknown;
  locationAddress?: string;
  location?: string;
  status?: BookingStatus | string;
  coordinates?: {
    lat?: number;
    lng?: number;
  };
}

interface UserRecord {
  id: string;
  name?: string;
  fullName?: string;
  email?: string;
  role?: string;
  createdAt?: unknown;
}

const db = getFirestore();

const tabDefinitions: Array<{ id: DashboardTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: ShieldCheck },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'cleaners', label: 'Cleaners', icon: UserCog },
  { id: 'bookings', label: 'Bookings', icon: CalendarIcon },
  { id: 'applications', label: 'Cleaner Applications', icon: FileText },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

function CalendarIcon({ className }: { className?: string }) {
  return <Clock3 className={className} />;
}

function formatField(value: unknown, fallback = '—') {
  if (typeof value === 'string' && value.trim()) return value;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (value && typeof value === 'object' && 'toDate' in value && typeof (value as { toDate?: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toLocaleString();
  }
  return fallback;
}

function getApplicationName(application: CleanerApplicationRecord) {
  return (
    application.fullName ||
    application.applicantName ||
    application.name ||
    application.email ||
    'Unnamed Applicant'
  );
}

function getApplicationEmail(application: CleanerApplicationRecord) {
  const email = application.email?.trim() || '';
  return email.includes('@') ? email : '';
}

function getApplicationContact(application: CleanerApplicationRecord) {
  return application.contactNumber || application.phone || '';
}

function getApplicationAddress(application: CleanerApplicationRecord) {
  return application.address || application.locationAddress || '';
}

function getApplicationIdReference(application: CleanerApplicationRecord) {
  return application.idReference || application.uploadedIdPath || application.idPath || '';
}

function getBookingCoordinates(booking: BookingRecord) {
  const lat = booking.coordinates?.lat;
  const lng = booking.coordinates?.lng;

  if (typeof lat === 'number' && typeof lng === 'number') {
    return `${lat},${lng}`;
  }

  return null;
}

function getMapUrl(booking: BookingRecord) {
  const coordinates = getBookingCoordinates(booking);

  if (coordinates) {
    return `https://www.google.com/maps?q=${coordinates}`;
  }

  const location = booking.locationAddress || booking.location;

  if (location) {
    return `https://www.google.com/maps?q=${encodeURIComponent(location)}`;
  }

  return '#';
}

function SectionCard({
  title,
  subtitle,
  children,
  action,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-5 shadow-lg shadow-black/20 backdrop-blur">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-100">{title}</h3>
          {subtitle ? <p className="mt-1 text-sm text-slate-400">{subtitle}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

export default function AdminDashboardPageEnhanced() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [cleaners, setCleaners] = useState<CleanerRecord[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [applications, setApplications] = useState<CleanerApplicationRecord[]>([]);
  const [loadingApplicationId, setLoadingApplicationId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    const unsubUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
      setUsers(snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...(docSnap.data() as Omit<UserRecord, 'id'>) })));
    });

    const unsubCleaners = onSnapshot(collection(db, 'cleaners'), (snapshot) => {
      setCleaners(snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...(docSnap.data() as Omit<CleanerRecord, 'id'>) })));
    });

    const unsubBookings = onSnapshot(collection(db, 'bookings'), (snapshot) => {
      setBookings(snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...(docSnap.data() as Omit<BookingRecord, 'id'>) })));
    });

    const applicationsQuery = query(
      collection(db, 'cleanerApplications'),
      where('status', 'in', ['pending', 'approved', 'rejected']),
    );

    const unsubApplications = onSnapshot(
      applicationsQuery,
      (snapshot) => {
        setApplications(snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...(docSnap.data() as Omit<CleanerApplicationRecord, 'id'>) })));
        setError(null);
      },
      (snapshotError) => {
        console.error('Failed to load cleaner applications', snapshotError);
        setError('Unable to load cleaner applications right now.');
      },
    );

    return () => {
      unsubUsers();
      unsubCleaners();
      unsubBookings();
      unsubApplications();
    };
  }, []);

  const pendingApplications = useMemo(
    () => applications.filter((application) => application.status === 'pending'),
    [applications],
  );

  const metrics = useMemo(
    () => ({
      users: users.length,
      cleaners: cleaners.length,
      bookings: bookings.length,
      pendingApplications: pendingApplications.length,
    }),
    [users.length, cleaners.length, bookings.length, pendingApplications.length],
  );

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const handleCancelLogout = () => {
    if (isLoggingOut) {
      return;
    }
    setShowLogoutConfirm(false);
  };

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);

    try {
      await logout();
      setShowLogoutConfirm(false);
      navigate('/login', { replace: true });
    } catch (logoutError) {
      console.error('Logout failed', logoutError);
      toast.error('Unable to sign out right now.');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const approveApplication = async (application: CleanerApplicationRecord) => {
    if (!application.id) return;

    setLoadingApplicationId(application.id);

    try {
      const cleanerName = getApplicationName(application);
      const cleanerEmail = getApplicationEmail(application);
      const cleanerContact = getApplicationContact(application);
      const cleanerAddress = getApplicationAddress(application);
      const cleanerIdReference = getApplicationIdReference(application);
      const cleanerUid = application.applicantUid || null;
      const hasValidEmail = cleanerEmail.includes("@");
      const cleanerRef = doc(db, 'cleaners', application.id);

      await setDoc(cleanerRef, {
        applicationId: application.id,
        applicantUid: cleanerUid,
        uid: cleanerUid,
        role: 'cleaner',
        status: 'approved',
        approvalStatus: 'approved',
        isAvailable: true,
        fullName: cleanerName,
        name: cleanerName,
        email: hasValidEmail ? cleanerEmail : '',
        contactNumber: cleanerContact,
        phone: cleanerContact,
        address: cleanerAddress,
        experience: application.experience || '',
        sourceIdReference: cleanerIdReference,
        createdAt: serverTimestamp(),
        approvedAt: serverTimestamp(),
      });

      if (cleanerUid) {
        await setDoc(
          doc(db, 'users', cleanerUid),
          {
            uid: cleanerUid,
            email: cleanerEmail,
            displayName: cleanerName,
            fullName: cleanerName,
            name: cleanerName,
            role: 'cleaner',
            status: 'active',
            approvalStatus: 'approved',
            cleanerId: application.id,
            applicationId: application.id,
            updatedAt: serverTimestamp(),
            createdAt: serverTimestamp(),
          },
          { merge: true },
        );
      }

      await updateDoc(doc(db, 'cleanerApplications', application.id), {
        status: 'approved',
        cleanerId: application.id,
        reviewedAt: serverTimestamp(),
      });

      toast.success('Cleaner application approved.');
    } catch (approvalError) {
      console.error('Failed to approve cleaner application', approvalError);
      toast.error('Could not approve this application.');
    } finally {
      setLoadingApplicationId(null);
    }
  };

  const rejectApplication = async (application: CleanerApplicationRecord) => {
    if (!application.id) return;

    setLoadingApplicationId(application.id);

    try {
      await updateDoc(doc(db, 'cleanerApplications', application.id), {
        status: 'rejected',
        reviewedAt: serverTimestamp(),
      });

      toast.success('Cleaner application rejected.');
    } catch (rejectionError) {
      console.error('Failed to reject cleaner application', rejectionError);
      toast.error('Could not reject this application.');
    } finally {
      setLoadingApplicationId(null);
    }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100">
        <div className="mx-auto max-w-2xl rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-black/30">
          <div className="mb-4 flex items-center gap-3 text-amber-300">
            <ShieldCheck className="h-6 w-6" />
            <span className="text-sm font-semibold uppercase tracking-[0.2em]">Admin access required</span>
          </div>
          <h1 className="text-3xl font-bold text-white">You are not signed in as an administrator.</h1>
          <p className="mt-3 max-w-xl text-slate-400">
            Please use the shared login page to access the admin dashboard.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/login"
              className="rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-400"
            >
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="border-b border-slate-800/80 bg-slate-950/95 px-4 py-4 shadow-lg shadow-black/20 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-400 p-3 text-white shadow-lg shadow-sky-500/20">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
                <p className="text-sm text-slate-400">Manage users, cleaners, bookings, and cleaner applications.</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Signed in as</p>
              <p className="text-sm font-medium text-slate-200">{user?.email || 'Administrator'}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-lg shadow-black/20">
            <p className="text-sm text-slate-400">Total Users</p>
            <div className="mt-3 flex items-end justify-between">
              <span className="text-3xl font-bold text-white">{metrics.users}</span>
              <Users className="h-8 w-8 text-sky-400" />
            </div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-lg shadow-black/20">
            <p className="text-sm text-slate-400">Active Cleaners</p>
            <div className="mt-3 flex items-end justify-between">
              <span className="text-3xl font-bold text-white">{metrics.cleaners}</span>
              <UserCog className="h-8 w-8 text-emerald-400" />
            </div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-lg shadow-black/20">
            <p className="text-sm text-slate-400">Bookings</p>
            <div className="mt-3 flex items-end justify-between">
              <span className="text-3xl font-bold text-white">{metrics.bookings}</span>
              <CalendarIcon className="h-8 w-8 text-amber-400" />
            </div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-lg shadow-black/20">
            <p className="text-sm text-slate-400">Pending Applications</p>
            <div className="mt-3 flex items-end justify-between">
              <span className="text-3xl font-bold text-white">{metrics.pendingApplications}</span>
              <Bell className="h-8 w-8 text-fuchsia-400" />
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {tabDefinitions.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={[
                  'inline-flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium transition',
                  isActive
                    ? 'border-sky-500/60 bg-sky-500/10 text-sky-300 shadow-lg shadow-sky-500/10'
                    : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-700 hover:bg-slate-800',
                ].join(' ')}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {error ? (
          <div className="mt-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        ) : null}

        <div className="mt-6 space-y-6">
          {activeTab === 'overview' ? (
            <div className="grid gap-6 xl:grid-cols-3">
              <SectionCard
                title="Cleaner Applications"
                subtitle="Review pending cleaner applications in real time."
                action={<ShieldCheck className="h-5 w-5 text-sky-400" />}
              >
                <div className="space-y-3">
                  {pendingApplications.slice(0, 3).map((application) => (
                    <div key={application.id} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-white">{getApplicationName(application)}</p>
                          <p className="text-sm text-slate-400">{getApplicationContact(application) || 'No contact details'}</p>
                        </div>
                        <span className="rounded-full border border-slate-700 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-300">
                          {application.status || 'pending'}
                        </span>
                      </div>
                    </div>
                  ))}
                  {pendingApplications.length === 0 ? <p className="text-sm text-slate-500">No cleaner applications yet.</p> : null}
                </div>
              </SectionCard>

              <SectionCard title="Recent Bookings" subtitle="Latest customer bookings coming from Firestore.">
                <div className="space-y-3">
                  {bookings.slice(0, 3).map((booking) => (
                    <div key={booking.id} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                      <p className="font-semibold text-white">{booking.customerName || 'Unknown customer'}</p>
                      <p className="text-sm text-slate-400">{booking.serviceType || 'Service not specified'}</p>
                    </div>
                  ))}
                  {bookings.length === 0 ? <p className="text-sm text-slate-500">No bookings available.</p> : null}
                </div>
              </SectionCard>

              <SectionCard title="Platform Summary" subtitle="A quick pulse on the marketplace.">
                <div className="space-y-4">
                  <div className="flex items-center justify-between rounded-2xl bg-slate-900/80 px-4 py-3">
                    <span className="text-sm text-slate-400">Applications Awaiting Review</span>
                    <span className="font-semibold text-white">{metrics.pendingApplications}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-slate-900/80 px-4 py-3">
                    <span className="text-sm text-slate-400">Registered Cleaners</span>
                    <span className="font-semibold text-white">{metrics.cleaners}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-slate-900/80 px-4 py-3">
                    <span className="text-sm text-slate-400">Customer Accounts</span>
                    <span className="font-semibold text-white">{metrics.users}</span>
                  </div>
                </div>
              </SectionCard>
            </div>
          ) : null}

          {activeTab === 'users' ? (
            <SectionCard title="Users" subtitle="Customers and other user accounts synced from Firestore.">
              <div className="overflow-hidden rounded-2xl border border-slate-800">
                <table className="min-w-full divide-y divide-slate-800">
                  <thead className="bg-slate-900">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Name</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Email</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 bg-slate-950/80">
                    {users.map((record) => (
                      <tr key={record.id}>
                        <td className="px-4 py-3 text-sm text-slate-200">{record.fullName || record.name || 'Unnamed user'}</td>
                        <td className="px-4 py-3 text-sm text-slate-400">{record.email || '—'}</td>
                        <td className="px-4 py-3 text-sm text-slate-300">{record.role || 'customer'}</td>
                      </tr>
                    ))}
                    {users.length === 0 ? (
                      <tr>
                        <td className="px-4 py-4 text-sm text-slate-500" colSpan={3}>
                          No users found.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </SectionCard>
          ) : null}

          {activeTab === 'cleaners' ? (
            <SectionCard title="Cleaners" subtitle="Approved cleaner records created from applications.">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {cleaners.map((cleaner) => (
                  <div key={cleaner.id} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-lg font-semibold text-white">{cleaner.fullName || cleaner.name || 'Unnamed cleaner'}</p>
                        <p className="text-sm text-slate-400">{cleaner.email || 'No email provided'}</p>
                      </div>
                      <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-300">
                        {cleaner.status || 'active'}
                      </span>
                    </div>
                    <div className="mt-4 space-y-2 text-sm text-slate-400">
                      <p>Contact: {cleaner.contactNumber || cleaner.phone || '—'}</p>
                      <p>Address: {cleaner.address || '—'}</p>
                      <p>Application ID: {cleaner.applicationId || '—'}</p>
                    </div>
                  </div>
                ))}
                {cleaners.length === 0 ? <p className="text-sm text-slate-500">No cleaner records available yet.</p> : null}
              </div>
            </SectionCard>
          ) : null}

          {activeTab === 'bookings' ? (
            <SectionCard title="Bookings" subtitle="Current bookings from the bookings collection.">
              <div className="space-y-4">
                {bookings.map((booking) => {
                  const mapsUrl = getMapUrl(booking);

                  return (
                    <div key={booking.id} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-lg font-semibold text-white">{booking.customerName || 'Unknown customer'}</p>
                            <span className="rounded-full border border-slate-700 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-300">
                              {booking.status || 'pending'}
                            </span>
                          </div>
                          <p className="text-sm text-slate-400">{booking.customerEmail || 'No customer email'}</p>
                          <p className="text-sm text-slate-300">Service: {booking.serviceType || '—'}</p>
                          <p className="text-sm text-slate-300">Scheduled: {formatField(booking.dateTime)}</p>
                          <p className="text-sm text-slate-300">Location: {booking.locationAddress || booking.location || '—'}</p>
                        </div>
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-2 text-sm font-semibold text-sky-300 transition hover:bg-sky-500/20"
                        >
                          <MapPinned className="h-4 w-4" />
                          Open in Maps
                        </a>
                      </div>
                    </div>
                  );
                })}
                {bookings.length === 0 ? <p className="text-sm text-slate-500">No bookings found.</p> : null}
              </div>
            </SectionCard>
          ) : null}

          {activeTab === 'applications' ? (
            <SectionCard
              title="Cleaner Applications"
              subtitle="Review, approve, and reject cleaner applications in real time."
            >
              <div className="space-y-4">
                {pendingApplications.map((application) => {
                  const status = application.status || 'pending';
                  const isBusy = loadingApplicationId === application.id;

                  return (
                    <div key={application.id} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center gap-3">
                            <h4 className="text-xl font-semibold text-white">{getApplicationName(application)}</h4>
                            <span
                              className={[
                                'rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide',
                                status === 'approved'
                                  ? 'bg-emerald-500/10 text-emerald-300'
                                  : status === 'rejected'
                                    ? 'bg-rose-500/10 text-rose-300'
                                    : 'bg-amber-500/10 text-amber-300',
                              ].join(' ')}
                            >
                              {status}
                            </span>
                          </div>

                          <div className="grid gap-2 text-sm text-slate-300 md:grid-cols-2">
                            <p>
                              <span className="text-slate-500">Contact:</span> {getApplicationContact(application) || '—'}
                            </p>
                            <p>
                              <span className="text-slate-500">Email:</span> {getApplicationEmail(application) || '—'}
                            </p>
                            <p className="md:col-span-2">
                              <span className="text-slate-500">Address:</span> {getApplicationAddress(application) || '—'}
                            </p>
                            <p className="md:col-span-2">
                              <span className="text-slate-500">Experience:</span> {application.experience || '—'}
                            </p>
                            <p className="md:col-span-2">
                              <span className="text-slate-500">Uploaded ID reference/path:</span> {getApplicationIdReference(application) || '—'}
                            </p>
                            {application.cleanerId ? (
                              <p className="md:col-span-2">
                                <span className="text-slate-500">Cleaner record:</span> {application.cleanerId}
                              </p>
                            ) : null}
                          </div>
                        </div>

                        <div className="flex flex-col gap-2 lg:w-56">
                          <button
                            type="button"
                            onClick={() => approveApplication(application)}
                            disabled={isBusy || status === 'approved'}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-emerald-900 disabled:text-emerald-200"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => rejectApplication(application)}
                            disabled={isBusy || status === 'rejected'}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <XCircle className="h-4 w-4" />
                            Reject
                          </button>
                          {isBusy ? <p className="text-center text-xs text-slate-500">Updating application...</p> : null}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {pendingApplications.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-950/70 p-8 text-center">
                    <p className="text-sm text-slate-500">No cleaner applications available.</p>
                  </div>
                ) : null}
              </div>
            </SectionCard>
          ) : null}

          {activeTab === 'analytics' ? (
            <div className="grid gap-6 xl:grid-cols-2">
              <SectionCard title="Platform Analytics" subtitle="Mock dashboard analytics preserved alongside live admin data.">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl bg-slate-900/80 p-4">
                    <p className="text-sm text-slate-400">Users</p>
                    <p className="mt-2 text-2xl font-bold text-white">{metrics.users}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-900/80 p-4">
                    <p className="text-sm text-slate-400">Cleaners</p>
                    <p className="mt-2 text-2xl font-bold text-white">{metrics.cleaners}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-900/80 p-4">
                    <p className="text-sm text-slate-400">Bookings</p>
                    <p className="mt-2 text-2xl font-bold text-white">{metrics.bookings}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-900/80 p-4">
                    <p className="text-sm text-slate-400">Pending Applications</p>
                    <p className="mt-2 text-2xl font-bold text-white">{metrics.pendingApplications}</p>
                  </div>
                </div>
              </SectionCard>

              <SectionCard title="System Activity" subtitle="A lightweight snapshot of recent administrative activity.">
                <div className="space-y-3">
                  <div className="flex items-center gap-3 rounded-2xl bg-slate-900/80 p-4">
                    <Clock3 className="h-5 w-5 text-sky-400" />
                    <div>
                      <p className="font-medium text-white">Realtime Firestore listeners are active</p>
                      <p className="text-sm text-slate-400">Cleaner applications, bookings, users, and cleaners update live.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 rounded-2xl bg-slate-900/80 p-4">
                    <FileText className="h-5 w-5 text-emerald-400" />
                    <div>
                      <p className="font-medium text-white">Applications are reviewable in-app</p>
                      <p className="text-sm text-slate-400">Approve and reject actions update Firestore immediately.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 rounded-2xl bg-slate-900/80 p-4">
                    <Trash2 className="h-5 w-5 text-rose-400" />
                    <div>
                      <p className="font-medium text-white">Rejected applications are retained</p>
                      <p className="text-sm text-slate-400">Applications are marked rejected instead of being deleted.</p>
                    </div>
                  </div>
                </div>
              </SectionCard>
            </div>
          ) : null}
        </div>
      </div>

      <LogoutConfirmDialog
        open={showLogoutConfirm}
        onConfirm={handleConfirmLogout}
        onCancel={handleCancelLogout}
        loading={isLoggingOut}
      />
    </div>
  );
}

export { AdminDashboardPageEnhanced };
