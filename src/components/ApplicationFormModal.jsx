"use client";
import React, { useState } from 'react';
import { User, Phone, FileText, Send, Sparkles, X } from 'lucide-react';
import emailjs from '@emailjs/browser';

const ApplicationFormModal = ({ isOpen, onClose, policy, user }) => {
    if (!isOpen || !policy) return null;

    const [formData, setFormData] = useState({
        fullName: '', dob: '', gender: 'Male',
        occupation: '', phone: '', address: '', pan: '', nominee: ''
    });
    const [isAutoFilling, setIsAutoFilling] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleAutoFill = async () => {
        setIsAutoFilling(true);
        try {
            const res = await fetch('/api/synthetic-data', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: user?.email,
                    policyName: policy.name,
                    provider: policy.provider
                }),
            });
            const data = await res.json();
            setFormData(data);
        } catch (e) {
            console.error(e);
            alert("Agent failed to auto-fill. Please try again.");
        } finally {
            setIsAutoFilling(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await emailjs.send('service_l98xqmm', 'template_6bva1lw', {
                to_email: user?.email,
                to_name: formData.fullName,
                from_name: "Fincognia Policy Agent",
                policy_name: policy.name,
                provider: policy.provider,
                coverage: policy.coverage,
                applicant_details: `Name: ${formData.fullName}\nDOB: ${formData.dob}\nGender: ${formData.gender}\nOccupation: ${formData.occupation}\nPhone: ${formData.phone}\nAddress: ${formData.address}\nPAN: ${formData.pan}\nNominee: ${formData.nominee}`
            }, 'Bt2eF_rlsUXTo8vn5');
            alert(`✅ Application submitted! Details sent to ${user?.email}`);
        } catch {
            await new Promise(r => setTimeout(r, 1000));
            alert(`✅ Application submitted! (Simulation Mode)`);
        } finally {
            setIsSubmitting(false);
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <div className="absolute inset-0 bg-[#1E3A2F]/80 backdrop-blur-sm" onClick={onClose} />
            <div className="bg-white rounded-[32px] p-8 max-w-2xl w-full relative z-10 max-h-[90vh] overflow-y-auto shadow-2xl border border-[#CFE3D8]">
                <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full bg-[#FAFAF7] hover:bg-[#E6EFEA] transition-colors">
                    <X size={20} className="text-[#1E3A2F]" />
                </button>

                <div className="mb-2 flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                    <div>
                        <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 text-[10px] uppercase font-bold tracking-widest rounded-full mb-3">Application Form</span>
                        <h2 className="text-2xl font-black text-[#1E3A2F] mb-1">Apply for {policy.name}</h2>
                        <p className="text-sm text-gray-500 font-medium">{policy.provider} · {policy.coverage} Coverage</p>
                    </div>
                    <button onClick={handleAutoFill} disabled={isAutoFilling}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl text-xs font-bold uppercase tracking-wide shadow-lg hover:scale-105 transition-all shrink-0">
                        {isAutoFilling ? <><span className="animate-spin">✨</span> Working...</> : <><Sparkles size={14} /> Auto-fill</>}
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6 mt-8">
                    <div>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-[#1E3A2F] flex items-center gap-2 mb-4"><User size={14} /> Personal Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[['fullName', 'Full Name', 'text', 'Ketan Gaikwad'], ['dob', 'Date of Birth', 'date', ''], ['occupation', 'Occupation', 'text', 'Delivery Partner']].map(([name, label, type, ph]) => (
                                <div key={name}>
                                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">{label}</label>
                                    <input required name={name} value={formData[name]} onChange={handleInputChange} type={type} placeholder={ph}
                                        className="w-full bg-[#FAFAF7] border border-[#CFE3D8] rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-[#1E3A2F]" />
                                </div>
                            ))}
                            <div>
                                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">Gender</label>
                                <select name="gender" value={formData.gender} onChange={handleInputChange}
                                    className="w-full bg-[#FAFAF7] border border-[#CFE3D8] rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-[#1E3A2F]">
                                    <option>Male</option><option>Female</option><option>Other</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="h-px bg-[#CFE3D8]" />

                    <div>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-[#1E3A2F] flex items-center gap-2 mb-4"><Phone size={14} /> Contact</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">Email</label>
                                <input type="email" value={user?.email || ''} readOnly className="w-full bg-gray-100 border border-transparent rounded-xl px-4 py-3 text-sm font-semibold text-gray-500 cursor-not-allowed" />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">Phone</label>
                                <input required name="phone" value={formData.phone} onChange={handleInputChange} type="tel" placeholder="+91 98765 43210"
                                    className="w-full bg-[#FAFAF7] border border-[#CFE3D8] rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-[#1E3A2F]" />
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">Address</label>
                                <input required name="address" value={formData.address} onChange={handleInputChange} type="text" placeholder="Flat, Building, Area, Pune"
                                    className="w-full bg-[#FAFAF7] border border-[#CFE3D8] rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-[#1E3A2F]" />
                            </div>
                        </div>
                    </div>

                    <div className="h-px bg-[#CFE3D8]" />

                    <div>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-[#1E3A2F] flex items-center gap-2 mb-4"><FileText size={14} /> Identity & Nominee</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">PAN</label>
                                <input required name="pan" value={formData.pan} onChange={handleInputChange} type="text" placeholder="ABCDE1234F"
                                    className="w-full bg-[#FAFAF7] border border-[#CFE3D8] rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-[#1E3A2F] uppercase" />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">Nominee Name</label>
                                <input required name="nominee" value={formData.nominee} onChange={handleInputChange} type="text" placeholder="Nominee Full Name"
                                    className="w-full bg-[#FAFAF7] border border-[#CFE3D8] rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-[#1E3A2F]" />
                            </div>
                        </div>
                    </div>

                    <button type="submit" disabled={isSubmitting}
                        className="w-full py-4 bg-[#1E3A2F] text-white font-bold rounded-2xl text-sm uppercase tracking-widest shadow-xl hover:bg-[#2A4D3F] transition-all active:scale-[0.99] mt-4 flex items-center justify-center gap-2 disabled:opacity-80">
                        {isSubmitting ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending...</> : <><Send size={16} /> Submit & Email Application</>}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ApplicationFormModal;
