import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { auth } from '@/lib/firebase';
import { createBooking } from '@/lib/db';
import { ChevronLeft, CheckCircle2, Smartphone, CreditCard, Building2, Wallet, ChevronRight, Lock, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const CONVENIENCE_FEE = 49; // ₹49 flat

type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'wallet';

const UPI_APPS = [
  { id: 'gpay', name: 'Google Pay', color: '#4285F4', emoji: '🟦' },
  { id: 'phonepe', name: 'PhonePe', color: '#5f259f', emoji: '🟣' },
  { id: 'paytm', name: 'Paytm', color: '#00b9f1', emoji: '🔵' },
  { id: 'bhim', name: 'BHIM UPI', color: '#ff7f00', emoji: '🟠' },
];

const BANKS = [
  'State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank',
  'Kotak Mahindra Bank', 'Punjab National Bank', 'Bank of Baroda', 'Yes Bank',
];

const WALLETS = [
  { id: 'paytm', name: 'Paytm Wallet', emoji: '🔵' },
  { id: 'amazon', name: 'Amazon Pay', emoji: '🟡' },
  { id: 'mobikwik', name: 'MobiKwik', emoji: '🔴' },
  { id: 'freecharge', name: 'FreeCharge', emoji: '🟢' },
];

export default function Checkout({ user }: { user: any }) {
  const location = useLocation();
  const navigate = useNavigate();
  const bookingData = location.state;

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Payment state
  const [method, setMethod] = useState<PaymentMethod>('upi');
  const [selectedUpiApp, setSelectedUpiApp] = useState('gpay');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [selectedBank, setSelectedBank] = useState(BANKS[0]);
  const [selectedWallet, setSelectedWallet] = useState('paytm');

  if (!bookingData) {
    return (
      <div className="p-6 text-white text-center mt-20">
        Invalid booking session.{' '}
        <button onClick={() => navigate('/booking')} className="text-netflix-red underline">
          Go back
        </button>
      </div>
    );
  }

  const totalAmount = bookingData.totalPrice + CONVENIENCE_FEE;

  const formatCard = (val: string) =>
    val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

  const formatExpiry = (val: string) =>
    val.replace(/\D/g, '').slice(0, 4).replace(/(.{2})/, '$1/');

  const handlePayment = async () => {
    setLoading(true);
    setError(null);

    try {
      const [hourMinute, ampm] = bookingData.time.split(' ');
      const [hours, minutes] = hourMinute.split(':');
      let hour = parseInt(hours);
      if (ampm === 'PM' && hour !== 12) hour += 12;
      if (ampm === 'AM' && hour === 12) hour = 0;

      const showtimeDate = new Date(bookingData.date);
      showtimeDate.setHours(hour, parseInt(minutes), 0, 0);

      const currentUserId =
        bookingData.userId || auth.currentUser?.uid || user?.id || 'demo-user';

      const bookingId = await createBooking(
        { ...bookingData, totalPrice: totalAmount, showtime: showtimeDate.toISOString() },
        currentUserId
      );

      setSuccess(true);
      setTimeout(() => {
        navigate(`/booking/ticket/${bookingId}`, { replace: true });
      }, 2000);
    } catch (error: any) {
      const errorMsg =
        error?.code === 'permission-denied'
          ? "Access denied. Please ensure you're properly logged in."
          : error?.message || 'Payment failed. Please try again.';
      setError(errorMsg);
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-netflix-black text-white flex flex-col items-center justify-center p-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mb-6 border-2 border-green-500"
        >
          <CheckCircle2 className="w-12 h-12 text-green-500" />
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold mb-2"
        >
          Payment Successful!
        </motion.h1>
        <p className="text-zinc-400">Generating your digital ticket...</p>
      </div>
    );
  }

  const METHODS: { id: PaymentMethod; label: string; icon: React.ReactNode }[] = [
    { id: 'upi', label: 'UPI', icon: <Smartphone className="w-5 h-5" /> },
    { id: 'card', label: 'Card', icon: <CreditCard className="w-5 h-5" /> },
    { id: 'netbanking', label: 'Net Banking', icon: <Building2 className="w-5 h-5" /> },
    { id: 'wallet', label: 'Wallets', icon: <Wallet className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white">
      {/* Header */}
      <header className="bg-black/90 border-b border-zinc-800 px-4 py-4 flex items-center gap-4 sticky top-0 z-10">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-zinc-800 rounded-full transition-colors"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div>
          <h1 className="text-xl font-bold">Secure Checkout</h1>
          <div className="flex items-center gap-1.5 mt-0.5">
            <Lock className="w-3 h-3 text-green-400" />
            <span className="text-xs text-green-400 font-medium">256-bit SSL Encrypted</span>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto p-4 md:p-8 pb-24">
        {/* Order Summary */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 mb-6">
          <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4">
            Order Summary
          </h2>
          <div className="font-bold text-lg mb-4 border-b border-zinc-800 pb-4">
            {bookingData.movieTitle}
          </div>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-zinc-300">
              <span>Date & Time</span>
              <span className="font-medium text-white">{bookingData.date} • {bookingData.time}</span>
            </div>
            <div className="flex justify-between text-zinc-300">
              <span>Seats ({bookingData.seats.length})</span>
              <span className="font-medium text-white">{bookingData.seats.join(', ')}</span>
            </div>
            <div className="flex justify-between text-zinc-300">
              <span>Ticket Price</span>
              <span className="font-medium text-white">₹{bookingData.totalPrice.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-zinc-300">
              <span>Convenience Fee</span>
              <span className="font-medium text-white">₹{CONVENIENCE_FEE}</span>
            </div>
          </div>
          <div className="flex justify-between items-center pt-4 mt-4 border-t border-zinc-700">
            <span className="text-base font-bold">Total Payable</span>
            <span className="text-2xl font-black text-netflix-red">
              ₹{totalAmount.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Payment Method Tabs */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden mb-6">
          {/* Tab Strip */}
          <div className="grid grid-cols-4 border-b border-zinc-800">
            {METHODS.map((m) => (
              <button
                key={m.id}
                onClick={() => setMethod(m.id)}
                className={`flex flex-col items-center gap-1 py-3 text-xs font-bold transition-colors ${
                  method === m.id
                    ? 'bg-netflix-red/10 text-netflix-red border-b-2 border-netflix-red'
                    : 'text-zinc-400 hover:text-zinc-200 border-b-2 border-transparent'
                }`}
              >
                {m.icon}
                {m.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="p-5">
            <AnimatePresence mode="wait">
              {/* ─── UPI ─── */}
              {method === 'upi' && (
                <motion.div
                  key="upi"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <p className="text-sm text-zinc-400 mb-4">Select your UPI app</p>
                  <div className="grid grid-cols-4 gap-3 mb-5">
                    {UPI_APPS.map((app) => (
                      <button
                        key={app.id}
                        onClick={() => setSelectedUpiApp(app.id)}
                        className={`flex flex-col items-center gap-2 py-3 rounded-xl border-2 transition-all ${
                          selectedUpiApp === app.id
                            ? 'border-netflix-red bg-netflix-red/10'
                            : 'border-zinc-700 hover:border-zinc-500'
                        }`}
                      >
                        <span className="text-2xl">{app.emoji}</span>
                        <span className="text-xs font-bold text-zinc-300 text-center leading-tight">
                          {app.name.split(' ')[0]}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Enter UPI ID (e.g. name@upi)"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-netflix-red transition-colors placeholder-zinc-600"
                    />
                  </div>
                </motion.div>
              )}

              {/* ─── CARD ─── */}
              {method === 'card' && (
                <motion.div
                  key="card"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-3"
                >
                  <p className="text-sm text-zinc-400 mb-1">Credit / Debit Card</p>
                  <input
                    type="text"
                    placeholder="Card Number"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCard(e.target.value))}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-netflix-red transition-colors placeholder-zinc-600 font-mono tracking-widest"
                    maxLength={19}
                  />
                  <input
                    type="text"
                    placeholder="Cardholder Name"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-netflix-red transition-colors placeholder-zinc-600"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                      maxLength={5}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-netflix-red transition-colors placeholder-zinc-600 font-mono"
                    />
                    <input
                      type="password"
                      placeholder="CVV"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.slice(0, 4))}
                      maxLength={4}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-netflix-red transition-colors placeholder-zinc-600 font-mono"
                    />
                  </div>
                  <div className="flex items-center gap-2 text-xs text-zinc-500 mt-1">
                    <Shield className="w-3 h-3" />
                    <span>Your card details are secure & never stored</span>
                  </div>
                </motion.div>
              )}

              {/* ─── NET BANKING ─── */}
              {method === 'netbanking' && (
                <motion.div
                  key="netbanking"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <p className="text-sm text-zinc-400 mb-4">Select your bank</p>
                  <div className="space-y-2">
                    {BANKS.map((bank) => (
                      <button
                        key={bank}
                        onClick={() => setSelectedBank(bank)}
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all text-sm font-medium ${
                          selectedBank === bank
                            ? 'border-netflix-red bg-netflix-red/10 text-white'
                            : 'border-zinc-700 hover:border-zinc-500 text-zinc-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Building2 className="w-4 h-4 text-zinc-400" />
                          {bank}
                        </div>
                        {selectedBank === bank && (
                          <div className="w-4 h-4 rounded-full bg-netflix-red flex items-center justify-center">
                            <div className="w-2 h-2 rounded-full bg-white" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* ─── WALLETS ─── */}
              {method === 'wallet' && (
                <motion.div
                  key="wallet"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <p className="text-sm text-zinc-400 mb-4">Select your wallet</p>
                  <div className="space-y-2">
                    {WALLETS.map((w) => (
                      <button
                        key={w.id}
                        onClick={() => setSelectedWallet(w.id)}
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all ${
                          selectedWallet === w.id
                            ? 'border-netflix-red bg-netflix-red/10 text-white'
                            : 'border-zinc-700 hover:border-zinc-500 text-zinc-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{w.emoji}</span>
                          <span className="text-sm font-medium">{w.name}</span>
                        </div>
                        {selectedWallet === w.id && (
                          <div className="w-4 h-4 rounded-full bg-netflix-red flex items-center justify-center">
                            <div className="w-2 h-2 rounded-full bg-white" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 p-4 bg-red-500/10 border border-red-600 rounded-xl text-red-300 text-sm">
            <p className="font-bold mb-1">Payment Failed</p>
            <p>{error}</p>
          </div>
        )}

        {/* Pay Button */}
        <button
          onClick={handlePayment}
          disabled={loading}
          className="w-full py-4 bg-netflix-red text-white font-bold rounded-xl text-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex justify-center items-center gap-3 shadow-[0_0_20px_rgba(229,9,20,0.4)]"
        >
          {loading ? (
            <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Lock className="w-5 h-5" />
              Pay ₹{totalAmount.toLocaleString('en-IN')} Securely
            </>
          )}
        </button>

        {/* Trust badges */}
        <div className="flex items-center justify-center gap-6 mt-5 text-zinc-600 text-xs">
          <div className="flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" />
            <span>PCI DSS Compliant</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            <span>Secured by RazorPay</span>
          </div>
        </div>
      </div>
    </div>
  );
}
