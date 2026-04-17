"use client";
import React, { useState, useEffect } from "react";
import { User, Phone, FileText, Send, X, Wand2, CheckCircle2, ArrowRight } from "lucide-react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

function displayFullName(raw) {
  if (raw == null) return "";
  if (typeof raw === "string") return raw.trim();
  if (typeof raw === "object" && raw.first != null) {
    return [raw.first, raw.middle, raw.last].filter(Boolean).join(" ").trim();
  }
  return "";
}

const emptyForm = () => ({
  fullName: "",
  dob: "",
  gender: "Male",
  occupation: "",
  phone: "",
  address: "",
  pan: "",
  nominee: "",
});

const ApplicationFormModal = ({ isOpen, onClose, policy, user }) => {
  const [formData, setFormData] = useState(emptyForm);
  const [recipientEmail, setRecipientEmail] = useState("");
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [isAgentFilling, setIsAgentFilling] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (!isOpen) {
      setSubmitted(false);
      setSubmitError("");
      return;
    }

    // Signed-out: nothing to load from Firestore — enable submit immediately
    if (!user?.uid) {
      setFormData(emptyForm());
      setRecipientEmail("");
      setProfileLoaded(true);
      setSubmitted(false);
      return;
    }

    let cancelled = false;
    setProfileLoaded(false);
    setSubmitted(false);

    (async () => {
      let emailFromDb = user.email || "";
      let nameFromDb = user.displayName || "";

      if (db) {
        try {
          const snap = await getDoc(doc(db, "users", user.uid));
          if (snap.exists()) {
            const p = snap.data();
            if (p.email) emailFromDb = p.email;
            const fn = displayFullName(p.fullName);
            if (fn) nameFromDb = fn;
          }
        } catch (e) {
          console.warn("Profile fetch:", e);
        }
      }

      if (cancelled) return;

      setRecipientEmail(emailFromDb);
      setFormData({
        ...emptyForm(),
        fullName: nameFromDb,
      });
      setProfileLoaded(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen, user?.uid, user?.email, user?.displayName]);

  if (!isOpen || !policy) return null;

  const handleFillWithAgent = async () => {
    setIsAgentFilling(true);
    try {
      const res = await fetch("/api/synthetic-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: recipientEmail,
          policyName: policy.name,
          provider: policy.provider,
          partialProfile: { ...formData },
        }),
      });
      const data = await res.json();
      setFormData((prev) => ({
        ...prev,
        ...data,
      }));
    } catch (e) {
      console.error(e);
      alert("Agent could not complete the form. Try again.");
    } finally {
      setIsAgentFilling(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSubmitError("");
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitError("");
    const missing = [];
    if (!formData.fullName?.trim()) missing.push("full name");
    if (!formData.dob) missing.push("date of birth");
    if (!formData.occupation?.trim()) missing.push("occupation");
    if (!formData.phone?.trim()) missing.push("phone");
    if (!formData.address?.trim()) missing.push("address");
    if (!formData.pan?.trim()) missing.push("PAN");
    if (!formData.nominee?.trim()) missing.push("nominee");
    if (missing.length) {
      setSubmitError(`Please complete: ${missing.join(", ")}.`);
      return;
    }
    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
    }, 500);
  };

  const handleDone = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center px-4">
      <div
        className="absolute inset-0 bg-[#1E3A2F]/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="bg-white rounded-[32px] p-8 max-w-2xl w-full relative z-10 max-h-[90vh] overflow-y-auto shadow-2xl border border-[#CFE3D8]">
        <button
          type="button"
          onClick={submitted ? handleDone : onClose}
          className="absolute top-6 right-6 p-2 rounded-full bg-[#FAFAF7] hover:bg-[#E6EFEA] transition-colors z-10"
        >
          <X size={20} className="text-[#1E3A2F]" />
        </button>

        {submitted ? (
          <div className="text-center py-6 md:py-10 px-2 animate-in fade-in zoom-in-95 duration-500">
            <div className="mx-auto mb-8 relative w-24 h-24">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-emerald-400/30 to-teal-600/20 blur-xl scale-150" />
              <div className="relative w-full h-full rounded-full bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center shadow-2xl shadow-emerald-900/25 ring-4 ring-white">
                <CheckCircle2 size={48} className="text-white" strokeWidth={2.5} />
              </div>
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600 mb-3">
              All set
            </p>
            <h2 className="text-2xl md:text-3xl font-black text-[#1E3A2F] mb-3 tracking-tight">
              Form filled & submitted
            </h2>
            <p className="text-sm text-gray-600 font-medium max-w-md mx-auto leading-relaxed mb-2">
              Your application for{" "}
              <span className="text-[#1E3A2F] font-bold">{policy.name}</span> is
              ready. Complete payment and underwriting on the insurer&apos;s official
              website when you&apos;re ready.
            </p>
            <p className="text-xs text-gray-400 font-medium mb-10">
              {policy.provider} · {policy.coverage}
            </p>
            <button
              type="button"
              onClick={handleDone}
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#1E3A2F] text-white font-bold rounded-2xl text-sm uppercase tracking-widest shadow-xl hover:bg-[#2A4D3F] transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              Done
              <ArrowRight size={18} />
            </button>
          </div>
        ) : (
          <>
            <div className="mb-2 flex flex-col md:flex-row md:justify-between md:items-start gap-4">
              <div>
                <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 text-[10px] uppercase font-bold tracking-widest rounded-full mb-3">
                  Agentic auto form
                </span>
                <h2 className="text-2xl font-black text-[#1E3A2F] mb-1">
                  Apply for {policy.name}
                </h2>
                <p className="text-sm text-gray-500 font-medium">
                  {policy.provider} · {policy.coverage}
                </p>
                {!profileLoaded && (
                  <p className="text-[10px] text-gray-400 mt-1">Loading your profile…</p>
                )}
              </div>
              <button
                type="button"
                onClick={handleFillWithAgent}
                disabled={isAgentFilling || !profileLoaded}
                className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl text-xs font-bold uppercase tracking-wide shadow-lg hover:scale-[1.02] transition-all shrink-0 disabled:opacity-50"
              >
                {isAgentFilling ? (
                  <>
                    <span className="animate-spin">✨</span> Filling…
                  </>
                ) : (
                  <>
                    <Wand2 size={14} /> Fill with agent
                  </>
                )}
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-6 mt-8"
              noValidate
            >
          {submitError && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
            >
              {submitError}
            </div>
          )}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#1E3A2F] flex items-center gap-2 mb-4">
              <User size={14} /> Personal details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                ["fullName", "Full name", "text", "As per PAN"],
                ["dob", "Date of birth", "date", ""],
                [
                  "occupation",
                  "Occupation",
                  "text",
                  "e.g. Delivery partner",
                ],
              ].map(([name, label, type, ph]) => (
                <div key={name}>
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">
                    {label}
                  </label>
                  <input
                    name={name}
                    value={formData[name]}
                    onChange={handleInputChange}
                    type={type}
                    placeholder={ph}
                    className="w-full bg-[#FAFAF7] border border-[#CFE3D8] rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-[#1E3A2F]"
                  />
                </div>
              ))}
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">
                  Gender
                </label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                  className="w-full bg-[#FAFAF7] border border-[#CFE3D8] rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-[#1E3A2F]"
                >
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
            </div>
          </div>

          <div className="h-px bg-[#CFE3D8]" />

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#1E3A2F] flex items-center gap-2 mb-4">
              <Phone size={14} /> Contact
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">
                  Email on file
                </label>
                <input
                  type="email"
                  value={recipientEmail}
                  readOnly
                  className="w-full bg-gray-100 border border-transparent rounded-xl px-4 py-3 text-sm font-semibold text-gray-600 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">
                  Phone
                </label>
                <input
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  type="tel"
                  placeholder="+91 98765 43210"
                  className="w-full bg-[#FAFAF7] border border-[#CFE3D8] rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-[#1E3A2F]"
                />
              </div>
              <div className="md:col-span-2">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">
                  Address
                </label>
                <input
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  type="text"
                  placeholder="Flat, area, city, PIN"
                  className="w-full bg-[#FAFAF7] border border-[#CFE3D8] rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-[#1E3A2F]"
                />
              </div>
            </div>
          </div>

          <div className="h-px bg-[#CFE3D8]" />

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#1E3A2F] flex items-center gap-2 mb-4">
              <FileText size={14} /> Identity & nominee
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">
                  PAN
                </label>
                <input
                  name="pan"
                  value={formData.pan}
                  onChange={handleInputChange}
                  type="text"
                  placeholder="ABCDE1234F"
                  className="w-full bg-[#FAFAF7] border border-[#CFE3D8] rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-[#1E3A2F] uppercase"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">
                  Nominee name
                </label>
                <input
                  name="nominee"
                  value={formData.nominee}
                  onChange={handleInputChange}
                  type="text"
                  placeholder="Full name"
                  className="w-full bg-[#FAFAF7] border border-[#CFE3D8] rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-[#1E3A2F]"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={
              isSubmitting || (!!user?.uid && !profileLoaded)
            }
            title={
              user?.uid && !profileLoaded
                ? "Loading your profile…"
                : undefined
            }
            className="w-full py-4 bg-[#1E3A2F] text-white font-bold rounded-2xl text-sm uppercase tracking-widest shadow-xl hover:bg-[#2A4D3F] transition-all active:scale-[0.99] mt-4 flex items-center justify-center gap-2 disabled:opacity-80"
          >
            {isSubmitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />{" "}
                Saving…
              </>
            ) : (
              <>
                <Send size={16} /> Submit application
              </>
            )}
          </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default ApplicationFormModal;
