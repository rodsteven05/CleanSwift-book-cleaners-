import type { ReactNode } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';

export type CleanerApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface CleanerApplicationPanelItem {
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
  status?: CleanerApplicationStatus;
  cleanerId?: string;
}

export interface CleanerApplicationsPanelProps {
  applications: CleanerApplicationPanelItem[];
  loadingApplicationId?: string | null;
  onApprove: (application: CleanerApplicationPanelItem) => void;
  onReject: (application: CleanerApplicationPanelItem) => void;
  renderStatusBadge?: (status: CleanerApplicationStatus) => ReactNode;
  emptyState?: ReactNode;
}

function getApplicationName(application: CleanerApplicationPanelItem) {
  return application.fullName || application.applicantName || application.name || 'Unnamed Applicant';
}

function getApplicationContact(application: CleanerApplicationPanelItem) {
  return application.contactNumber || application.phone || '—';
}

function getApplicationEmail(application: CleanerApplicationPanelItem) {
  return application.email || '—';
}

function getApplicationAddress(application: CleanerApplicationPanelItem) {
  return application.address || application.locationAddress || '—';
}

function getApplicationExperience(application: CleanerApplicationPanelItem) {
  return application.experience || '—';
}

function getApplicationIdReference(application: CleanerApplicationPanelItem) {
  return application.idReference || application.uploadedIdPath || application.idPath || '—';
}

function defaultStatusBadge(status: CleanerApplicationStatus) {
  const styles =
    status === 'approved'
      ? 'bg-emerald-500/10 text-emerald-300'
      : status === 'rejected'
        ? 'bg-rose-500/10 text-rose-300'
        : 'bg-amber-500/10 text-amber-300';

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${styles}`}>
      {status}
    </span>
  );
}

export default function CleanerApplicationsPanel({
  applications,
  loadingApplicationId,
  onApprove,
  onReject,
  renderStatusBadge,
  emptyState,
}: CleanerApplicationsPanelProps) {
  if (applications.length === 0) {
    return (
      <>
        {emptyState || (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-950/70 p-8 text-center">
            <p className="text-sm text-slate-500">No cleaner applications available.</p>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="space-y-4">
      {applications.map((application) => {
        const status = application.status || 'pending';
        const isBusy = loadingApplicationId === application.id;
        const statusBadge = renderStatusBadge ? renderStatusBadge(status) : defaultStatusBadge(status);

        return (
          <div key={application.id} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <h4 className="text-xl font-semibold text-white">{getApplicationName(application)}</h4>
                  {statusBadge}
                </div>

                <div className="grid gap-2 text-sm text-slate-300 md:grid-cols-2">
                  <p>
                    <span className="text-slate-500">Contact:</span> {getApplicationContact(application)}
                  </p>
                  <p>
                    <span className="text-slate-500">Email:</span> {getApplicationEmail(application)}
                  </p>
                  <p className="md:col-span-2">
                    <span className="text-slate-500">Address:</span> {getApplicationAddress(application)}
                  </p>
                  <p className="md:col-span-2">
                    <span className="text-slate-500">Experience:</span> {getApplicationExperience(application)}
                  </p>
                  <p className="md:col-span-2">
                    <span className="text-slate-500">Uploaded ID reference/path:</span> {getApplicationIdReference(application)}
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
                  onClick={() => onApprove(application)}
                  disabled={isBusy || status === 'approved'}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-emerald-900 disabled:text-emerald-200"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => onReject(application)}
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
    </div>
  );
}

export { CleanerApplicationsPanel };