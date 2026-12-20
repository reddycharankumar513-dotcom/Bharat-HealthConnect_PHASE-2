import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { mockDiagnosticTests } from '../../data/mockLabTests';
import { DiagnosticTest } from '../../types';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Modal } from '../../components/common/Modal';
import {
  FlaskConical,
  Search,
  Calendar,
  Home,
  Building2,
  CheckCircle2,
  CreditCard,
} from 'lucide-react';

export const LabCatalogPage: React.FC = () => {
  const { createLabBooking, isAuthenticated, showToast } = useApp();

  const [tests, setTests] = useState<DiagnosticTest[]>(mockDiagnosticTests);
  const [labs, setLabs] = useState<Array<{ id: string; name: string; city: string; rating: number }>>([]);
  const [selectedLabId, setSelectedLabId] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [bookingTest, setBookingTest] = useState<DiagnosticTest | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState<{ bookingRef: string; testName: string } | null>(null);

  const [collectionType, setCollectionType] = useState<'Home Collection' | 'Lab Visit'>('Home Collection');
  const [scheduledDate, setScheduledDate] = useState(() => {
    const tmr = new Date();
    tmr.setDate(tmr.getDate() + 1);
    return tmr.toISOString().split('T')[0];
  });
  const [scheduledTime, setScheduledTime] = useState('08:00 AM');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/lab/tests');
        if (res.success && Array.isArray(res.tests) && res.tests.length > 0) {
          setTests(res.tests);
        }
        if (res.success && Array.isArray(res.laboratories) && res.laboratories.length > 0) {
          setLabs(res.laboratories);
          setSelectedLabId(res.laboratories[0].id);
        }
      } catch {
        // Keep seeded mock fallback when server unreachable
      }
    };
    load();
  }, []);

  const categories = ['All', ...Array.from(new Set(tests.map((t) => t.category || 'General')))];

  const filteredTests = tests.filter((t) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      (t.name || '').toLowerCase().includes(q) ||
      ((t as any).code || (t as any).testCode || '').toLowerCase().includes(q) ||
      (t.description || '').toLowerCase().includes(q);
    const matchesCategory = selectedCategory === 'All' || (t.category || 'General') === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingTest) return;

    if (isAuthenticated) {
      setSubmitting(true);
      try {
        const res = await api.post('/lab/bookings', {
          testId: bookingTest.id,
          laboratoryId: selectedLabId || undefined,
          collectionType,
          scheduledDate,
          scheduledTime,
        });
        if (res.success && res.booking) {
          showToast(res.message || 'Diagnostic test booked & invoice created!', 'success');
          setBookingConfirmed({ bookingRef: res.booking.bookingRef, testName: bookingTest.name });
          setBookingTest(null);
          return;
        }
        showToast(res.message || 'Could not book test', 'error');
        return;
      } catch (err: any) {
        showToast(err?.message || 'Booking failed', 'error');
        return;
      } finally {
        setSubmitting(false);
      }
    }

    createLabBooking(
      bookingTest.id,
      bookingTest.name,
      bookingTest.priceINR,
      collectionType,
      scheduledDate,
      scheduledTime
    );
    setBookingTest(null);
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <FlaskConical className="w-6 h-6 text-teal-600" />
          Diagnostic Test Catalogue & Home Phlebotomy
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          NABL ISO-standard pathology profiles with barcoded sample tracking and encrypted patient report delivery
        </p>
      </div>

      {bookingConfirmed && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-emerald-900">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>
              Booked <strong>{bookingConfirmed.testName}</strong> (Ref: <span className="font-mono font-bold">{bookingConfirmed.bookingRef}</span>). Offline invoice generated for counter settlement.
            </span>
          </div>
          <Link
            to="/patient/payments"
            className="px-3.5 py-1.5 bg-medblue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Pay Diagnostic Invoice</span>
          </Link>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-card grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search tests (e.g. CBC, HbA1c, Lipid, Thyroid, LFT)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-teal-500 focus:bg-white"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All Diagnostic Categories' : c}
            </option>
          ))}
        </select>
      </div>

      {/* Test Catalogue Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTests.map((test) => (
          <div
            key={test.id}
            className="bg-white rounded-3xl border border-slate-200 p-6 shadow-card hover:shadow-elevated transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <span className="font-mono text-[10px] font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
                  {test.code}
                </span>
                <span className="text-xs font-semibold text-slate-500">{test.category}</span>
              </div>

              <div>
                <h3 className="font-bold text-base text-slate-900 leading-snug">{test.name}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{test.description}</p>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-600 space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Sample Specimen:</span>
                  <span className="font-medium text-slate-800">{test.sampleType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Fasting Requirement:</span>
                  <span className={test.fastingRequired ? 'text-amber-700 font-bold' : 'text-slate-700'}>
                    {test.fastingRequired ? '10-12 Hrs Fasting' : 'Non-Fasting'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Turnaround Time (TAT):</span>
                  <span className="font-semibold text-teal-700">{test.tatHours} Hours</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Standard Price</span>
                <strong className="text-lg font-extrabold text-slate-900">₹{test.priceINR}</strong>
              </div>

              <button
                onClick={() => setBookingTest(test)}
                className="py-2 px-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-colors flex items-center gap-1.5"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Book Test</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Booking Modal */}
      {bookingTest && (
        <Modal
          isOpen={!!bookingTest}
          onClose={() => setBookingTest(null)}
          title={`Book Diagnostic Test: ${bookingTest.name.split('(')[0]}`}
          subtitle={`Standard Price: ₹${bookingTest.priceINR} (Subsidized INR Rate)`}
          maxWidth="md"
        >
          <form onSubmit={handleConfirmBooking} className="space-y-4">
            {labs.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Select Verified Laboratory</label>
                <select
                  value={selectedLabId}
                  onChange={(e) => setSelectedLabId(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800"
                >
                  {labs.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} ({l.city}) — ★ {l.rating}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Sample Collection Preference
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setCollectionType('Home Collection')}
                  className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                    collectionType === 'Home Collection'
                      ? 'border-teal-600 bg-teal-50 text-teal-800 ring-1 ring-teal-600'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  <Home className="w-4 h-4 text-teal-600" />
                  <span>Home Phlebotomy</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCollectionType('Lab Visit')}
                  className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                    collectionType === 'Lab Visit'
                      ? 'border-teal-600 bg-teal-50 text-teal-800 ring-1 ring-teal-600'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  <Building2 className="w-4 h-4 text-teal-600" />
                  <span>Visit Lab Center</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Date</label>
              <input
                type="date"
                value={scheduledDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Time Slot</label>
              <select
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800"
              >
                <option>07:00 AM (Early Fasting)</option>
                <option>08:00 AM (Recommended)</option>
                <option>09:30 AM</option>
                <option>11:00 AM</option>
                <option>04:00 PM</option>
              </select>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBookingTest(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-md transition-colors"
              >
                {submitting ? 'Booking...' : 'Confirm Test Booking'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
