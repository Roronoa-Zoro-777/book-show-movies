import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { db, auth } from '@/lib/firebase';
import { collection, doc, setDoc, deleteDoc, onSnapshot, query, where, serverTimestamp } from 'firebase/firestore';
import { ChevronLeft, Info, Armchair, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface SeatLock {
  id: string;
  showtimeId: string;
  seatId: string;
  lockedBy: string;
  lockedAt: any;
  status: 'locked' | 'booked';
}

const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
const COLS = 10;
const SEAT_PRICE = 299; // ₹299 per seat

// Mock AI Agent Utility
const getSmartRecommendations = (theaterId: string | null, time: string | null) => {
  return [
    { type: 'time', text: 'Next showtime at 07:30 PM has 45 seats available.' },
    { type: 'theater', text: 'Starlight Cinemas (3.5 km away) has seats for the 04:00 PM show.' }
  ];
};

export default function SeatSelection({ user }: { user: any }) {
  const { movieId, showtimeId } = useParams();
  const [searchParams] = useSearchParams();
  const theaterId = searchParams.get('theaterId');
  const time = searchParams.get('time');
  const date = searchParams.get('date');
  const navigate = useNavigate();
  const location = useLocation();
  const movie = location.state?.movie;
  
  // Consistent user ID for this session - use auth if available, otherwise demo user
  const getUserId = () => {
    return auth.currentUser?.uid || user?.id || 'demo-user';
  };
  
  const THEATERS = [
    { id: 't1', name: 'Zoro Multiplex Downtown' },
    { id: 't2', name: 'Starlight Cinemas' },
    { id: 't3', name: 'Grand Galaxy Theater' },
  ];
  const theaterName = THEATERS.find(t => t.id === theaterId)?.name || 'Zoro Multiplex';

  const [locks, setLocks] = useState<Record<string, SeatLock>>({});
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!showtimeId) return;

    // Listen to all locks for this showtime
    const q = query(collection(db, 'seat_locks'), where('showtimeId', '==', showtimeId));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const currentLocks: Record<string, SeatLock> = {};
      const now = new Date().getTime();
      
      snapshot.forEach((doc) => {
        const data = doc.data() as SeatLock;
        
        // Check if lock is expired (older than 5 minutes) and not booked
        const lockedAtTime = data.lockedAt?.toMillis() || now;
        const isExpired = data.status === 'locked' && (now - lockedAtTime > 5 * 60 * 1000);
        
        if (!isExpired || data.status === 'booked') {
          currentLocks[data.seatId] = { ...data, id: doc.id };
        }
      });
      
      setLocks(currentLocks);
      
      // Update our local selection if someone else grabbed our seat or it expired
      setSelectedSeats(prev => prev.filter(seatId => {
        const lock = currentLocks[seatId];
        const currentId = auth.currentUser?.uid || user.id;
        return lock && lock.lockedBy === currentId && lock.status === 'locked';
      }));
      
      setLoading(false);
    }, (error) => {
      console.error("Error listening to seat locks:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [showtimeId, user.id]);

  const handleSeatClick = async (seatId: string) => {
    if (!showtimeId || !user) return;

    const currentId = getUserId();
    const existingLock = locks[seatId];
    const isMyLock = existingLock?.lockedBy === currentId;
    const lockDocRef = doc(db, 'seat_locks', `${showtimeId}_${seatId}`);

    try {
      if (existingLock && !isMyLock) {
        // Seat is locked by someone else
        alert("This seat was just taken. Please select another seat.");
        return;
      }

      if (isMyLock) {
        // Unlock seat
        await deleteDoc(lockDocRef);
        setSelectedSeats(prev => prev.filter(id => id !== seatId));
      } else {
        // Check limit
        if (selectedSeats.length >= 10) {
          alert("You can only select up to 10 seats.");
          return;
        }
        
        // Lock seat
        await setDoc(lockDocRef, {
          showtimeId,
          seatId,
          lockedBy: currentId,
          lockedAt: serverTimestamp(),
          status: 'locked'
        });
        setSelectedSeats(prev => [...prev, seatId]);
      }
    } catch (error: any) {
      console.error("Failed to toggle seat lock:", error);
      const errorMsg = error?.code === 'permission-denied' 
        ? "Unable to lock seat. Please ensure you're properly logged in." 
        : "Failed to select seat. It might have just been taken!";
      alert(errorMsg);
    }
  };

  const handleContinue = () => {
    if (selectedSeats.length === 0) return;
    
    // Validate that seat locks exist before proceeding to checkout
    const currentId = getUserId();
    const allSeatsLocked = selectedSeats.every(seatId => {
      const lock = locks[seatId];
      return lock && lock.lockedBy === currentId && lock.status === 'locked';
    });

    if (!allSeatsLocked) {
      alert("Some of your selected seats were lost. Please try selecting them again.");
      setSelectedSeats([]);
      return;
    }
    
    // Pass booking details to checkout via state
    navigate('/booking/checkout', {
      state: {
        movieId,
        movieTitle: movie?.title || "Movie Title",
        moviePoster: movie?.poster_path || null,
        showtimeId,
        theaterId,
        theaterName,
        time,
        date,
        seats: selectedSeats,
        totalPrice: selectedSeats.length * SEAT_PRICE,
        userId: currentId  // Include userId for consistency
      }
    });
  };

  if (loading) {
    return <div className="min-h-screen bg-netflix-black flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-netflix-red border-t-transparent rounded-full animate-spin"></div>
    </div>;
  }

  const totalSeats = ROWS.length * COLS;
  const unavailableSeats = Object.keys(locks).length;
  const isSoldOut = unavailableSeats >= totalSeats - 5; // Consider sold out if 5 or fewer seats left

  return (
    <div className="min-h-screen bg-netflix-black text-white flex flex-col">
      {/* Header */}
      <header className="bg-black/90 border-b border-zinc-800 px-4 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-zinc-800 rounded-full transition-colors">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-lg font-bold">Select Seats</h1>
            <p className="text-xs text-zinc-400">{date} • {time}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm font-bold text-netflix-red">{selectedSeats.length} Seats</p>
          <p className="text-xs text-zinc-400">${selectedSeats.length * SEAT_PRICE}</p>
        </div>
      </header>

      <main className="flex-1 overflow-auto p-6 pb-32">
        {/* AI Recommendations if nearly sold out */}
        {isSoldOut && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto mb-8 bg-zinc-900/80 border border-netflix-red/30 rounded-xl p-4"
          >
            <div className="flex items-center gap-2 mb-3 text-netflix-red">
              <Sparkles className="w-5 h-5" />
              <h3 className="font-bold">AI Agent Recommendations</h3>
            </div>
            <p className="text-sm text-zinc-300 mb-4">This showtime is nearly sold out. Here are some alternatives:</p>
            <div className="space-y-2">
              {getSmartRecommendations(theaterId, time).map((rec, i) => (
                <div key={i} className="bg-black/50 p-3 rounded-lg border border-zinc-800 text-sm flex items-center justify-between">
                  <span>{rec.text}</span>
                  <button onClick={() => navigate(-1)} className="text-netflix-red font-bold hover:underline">View</button>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Screen */}
        <div className="max-w-3xl mx-auto mb-16">
          <div className="h-2 w-full bg-gradient-to-r from-transparent via-netflix-red to-transparent rounded-[100%] opacity-50 blur-[2px]"></div>
          <div className="h-12 w-full bg-gradient-to-b from-netflix-red/20 to-transparent flex items-start justify-center pt-2">
            <span className="text-xs tracking-[0.5em] text-zinc-500 uppercase">Screen</span>
          </div>
        </div>

        {/* Seat Matrix */}
        <div className="max-w-3xl mx-auto overflow-x-auto pb-8">
          <div className="min-w-[600px] flex flex-col gap-4">
            {ROWS.map((row) => (
              <div key={row} className="flex items-center justify-center gap-2">
                <div className="w-6 text-center text-sm font-bold text-zinc-600">{row}</div>
                <div className="flex gap-2">
                  {Array.from({ length: COLS }).map((_, i) => {
                    const seatId = `${row}${i + 1}`;
                    const lock = locks[seatId];
                    const currentId = auth.currentUser?.uid || user.id;
                    const isMyLock = lock?.lockedBy === currentId;
                    const isBooked = lock?.status === 'booked';
                    const isLockedByOther = lock && !isMyLock && !isBooked;

                    let seatClass = "border-zinc-700 text-zinc-700 hover:border-zinc-400 hover:text-zinc-400"; // Available
                    if (isBooked) seatClass = "bg-zinc-800 border-zinc-800 text-zinc-900 cursor-not-allowed opacity-50"; // Booked
                    else if (isLockedByOther) seatClass = "bg-zinc-600 border-zinc-600 text-zinc-800 cursor-not-allowed"; // Locked by someone else
                    else if (isMyLock) seatClass = "bg-netflix-red border-netflix-red text-white shadow-[0_0_10px_rgba(229,9,20,0.5)]"; // Selected by me

                    // Add a gap for the aisle
                    const isAisle = i === 4;

                    return (
                      <React.Fragment key={seatId}>
                        <button
                          disabled={isBooked || isLockedByOther}
                          onClick={() => handleSeatClick(seatId)}
                          className={`w-10 h-10 rounded-t-lg border-2 flex items-center justify-center transition-all duration-200 ${seatClass}`}
                          title={isBooked ? 'Booked' : isLockedByOther ? 'Reserved' : seatId}
                        >
                          <span className="text-[10px] font-bold">{i + 1}</span>
                        </button>
                        {isAisle && <div className="w-8" />} {/* Aisle */}
                      </React.Fragment>
                    );
                  })}
                </div>
                <div className="w-6 text-center text-sm font-bold text-zinc-600">{row}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="max-w-md mx-auto mt-8 flex justify-center gap-6 text-sm text-zinc-400">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-zinc-700 rounded-t-sm"></div>
            <span>Available</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-netflix-red rounded-t-sm"></div>
            <span>Selected</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-zinc-600 rounded-t-sm"></div>
            <span>Reserved</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-zinc-800 rounded-t-sm opacity-50"></div>
            <span>Booked</span>
          </div>
        </div>
      </main>

      {/* Footer Action */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-black/95 border-t border-zinc-800 backdrop-blur-lg">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div>
            {selectedSeats.length > 0 ? (
              <p className="text-sm text-zinc-300">
                <span className="font-bold text-white">{selectedSeats.join(', ')}</span>
              </p>
            ) : (
              <p className="text-sm text-zinc-500">Select seats to proceed</p>
            )}
          </div>
          <button
            disabled={selectedSeats.length === 0}
            onClick={handleContinue}
            className="px-8 py-3 bg-netflix-red text-black font-bold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-red-500 transition-colors"
          >
            Pay ₹{selectedSeats.length * SEAT_PRICE}
          </button>
        </div>
      </div>
    </div>
  );
}
