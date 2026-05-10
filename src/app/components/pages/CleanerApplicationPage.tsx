import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { BadgeCheck, FileText, MapPin, Phone, Sparkles, X } from "lucide-react";
import { addDoc, collection, getFirestore, serverTimestamp } from "firebase/firestore";
import { app, auth } from "../../../firebase";

export interface CleanerApplicationPageProps {
  open: boolean;
  onClose: () => void;
  initialEmail?: string;
}

interface CleanerApplicationFormState {
  applicantName: string;
  applicantEmail: string;
  contactNumber: string;
  address: string;
  experience: string;
  uploadedIdReference: string;
}

const db = getFirestore(app);

const defaultFormState: CleanerApplicationFormState = {
  applicantName: "",
  applicantEmail: "",
  contactNumber: "",
  address: "",
  experience: "",
  uploadedIdReference: "",
};

export default function CleanerApplicationPage({
  open,
  onClose,
  initialEmail,
}: CleanerApplicationPageProps) {
  const [formState, setFormState] = useState<CleanerApplicationFormState>(defaultFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    setFormState({
      ...defaultFormState,
      applicantEmail: initialEmail ?? auth.currentUser?.email ?? "",
    });
    setIsSubmitting(false);
    setSuccessMessage(null);
    setErrorMessage(null);
  }, [initialEmail, open]);

  if (!open) {
    return null;
  }

  const handleChange =
    (field: keyof CleanerApplicationFormState) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { value } = event.target;
      setFormState((current) => ({
        ...current,
        [field]: value,
      }));
    };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const applicantEmail = formState.applicantEmail.trim().toLowerCase();
      await addDoc(collection(db, "cleanerApplications"), {
        applicantName: formState.applicantName.trim(),
        applicantEmail,
        email: applicantEmail,
        contactNumber: formState.contactNumber.trim(),
        phone: formState.contactNumber.trim(),
        address: formState.address.trim(),
        experience: formState.experience.trim(),
        uploadedIdReference: formState.uploadedIdReference.trim(),
        status: "pending",
        source: "login-page",
        applicantUid: auth.currentUser?.uid ?? null,
        uid: auth.currentUser?.uid ?? null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setSuccessMessage("Your cleaner application has been submitted successfully.");
      setFormState(defaultFormState);
      window.setTimeout(() => {
        onClose();
      }, 900);
    } catch (error) {
      console.error("Cleaner application submission failed:", error);
      setErrorMessage("Unable to submit your application right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 px-4 py-6 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-slate-900 text-slate-100 shadow-2xl">
        <div className="bg-gradient-to-r from-emerald-500/20 via-cyan-500/15 to-blue-500/20 px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">
                <Sparkles className="h-3.5 w-3.5" />
                Cleaner Application
              </div>
              <h2 className="text-2xl font-bold text-white">Apply as a Cleaner</h2>
              <p className="mt-2 max-w-xl text-sm text-slate-300">
                Tell us a little about yourself and our team will review your application.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/10 p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
              aria-label="Close cleaner application form"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2">
              <span className="flex items-center gap-2 text-sm font-medium text-slate-200">
                <BadgeCheck className="h-4 w-4 text-emerald-300" />
                Full Name
              </span>
              <input
                type="text"
                value={formState.applicantName}
                onChange={handleChange("applicantName")}
                placeholder="Your full name"
                className="w-full rounded-2xl border border-white/10 bg-slate-800/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-400 focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/20"
                required
              />
            </label>

            <label className="space-y-2">
              <span className="flex items-center gap-2 text-sm font-medium text-slate-200">
                <FileText className="h-4 w-4 text-cyan-300" />
                Email Address
              </span>
              <input
                type="email"
                value={formState.applicantEmail}
                onChange={handleChange("applicantEmail")}
                placeholder="you@example.com"
                className="w-full rounded-2xl border border-white/10 bg-slate-800/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-400 focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/20"
                required
              />
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2">
              <span className="flex items-center gap-2 text-sm font-medium text-slate-200">
                <Phone className="h-4 w-4 text-cyan-300" />
                Contact Number
              </span>
              <input
                type="tel"
                value={formState.contactNumber}
                onChange={handleChange("contactNumber")}
                placeholder="+1 555 000 1234"
                className="w-full rounded-2xl border border-white/10 bg-slate-800/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-400 focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/20"
                required
              />
            </label>

            <label className="space-y-2">
              <span className="flex items-center gap-2 text-sm font-medium text-slate-200">
                <MapPin className="h-4 w-4 text-emerald-300" />
                Address
              </span>
              <input
                type="text"
                value={formState.address}
                onChange={handleChange("address")}
                placeholder="Street, city, state"
                className="w-full rounded-2xl border border-white/10 bg-slate-800/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-400 focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/20"
                required
              />
            </label>
          </div>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-200">Experience</span>
            <textarea
              value={formState.experience}
              onChange={handleChange("experience")}
              placeholder="Briefly describe your cleaning experience and service areas."
              rows={4}
              className="w-full rounded-2xl border border-white/10 bg-slate-800/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-400 focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/20"
              required
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-200">Uploaded ID Reference / Path</span>
            <input
              type="text"
              value={formState.uploadedIdReference}
              onChange={handleChange("uploadedIdReference")}
              placeholder="File name, storage path, or reference ID"
              className="w-full rounded-2xl border border-white/10 bg-slate-800/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-400 focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/20"
              required
            />
          </label>

          {errorMessage ? (
            <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {errorMessage}
            </div>
          ) : null}

          {successMessage ? (
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
              {successMessage}
            </div>
          ) : null}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? "Submitting..." : "Submit Application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
