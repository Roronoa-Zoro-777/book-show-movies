import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth } from '@/lib/firebase';
import { collection, query, where, orderBy, getDocs, doc, deleteDoc } from 'firebase/firestore';
import { Ticket, Calendar, Clock, MapPin, ChevronRight, Loader2, ChevronLeft } from 'lucide-react';

export default function MyBookings({ user }: { user: any }) {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [debugInfo, setDebugInfo] = useState<any>(null); // Added debug state
  const navigate = useNavigate();

  const handleDeleteBooking = async (bookingId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to cancel this booking? This action cannot be undone.')) {
      try {
        await deleteDoc(doc(db, 'bookings', bookingId));
        setBookings(prev => prev.filter(b => b.id !== bookingId));
      } catch (error) {
        console.error("Error deleting booking:", error);
        alert("Failed to delete booking. Please try again.");
      }
    }
  };

  useEffect(() => {
    const fetchBookings = async () => {
      const currentUserId = user?.uid || user?.id;

      if (!currentUserId) {
        setLoading(false);
        return;
      }

      console.log("MyBookings: Fetching tickets for user:", currentUserId);

      try {
        // DIAGNOSTIC 1: Fetch ALL bookings in the database to see what's actually there
        const allBookingsSnapshot = await getDocs(collection(db, 'bookings'));
        const allBookingsRaw: any[] = allBookingsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        console.log(`DIAGNOSTIC: Found ${allBookingsRaw.length} total bookings in DB.`);
        allBookingsRaw.forEach((b: any) => {
          console.log(`- Booking [${b.id}] -> userId: ${b.userId} (Type: ${typeof b.userId}) - Movie: ${b.movieTitle}`);
        });

        // Diagnostics info to render on screen
        const diagnosticInfo = {
          searchingForId: currentUserId,
          foundTotalDbCount: allBookingsRaw.length,
          foundMatchingCount: allBookingsRaw.filter(b => b.userId === currentUserId).length
        };
        setDebugInfo(diagnosticInfo);

        // DIAGNOSTIC 2: Filter client-side based on the exact string
        const fetchedBookings = allBookingsRaw.filter(b => b.userId === currentUserId);

        // Client-side sorting as a fallback for missing composite index
        fetchedBookings.sort((a: any, b: any) => {
          const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
          const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
          return dateB - dateA;
        });

        console.log(`MyBookings: Filtered down to ${fetchedBookings.length} tickets`);
        setBookings(fetchedBookings);
      } catch (error: any) {
        console.error("Error fetching bookings:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-netflix-black flex flex-col items-center justify-center text-white">
        <Loader2 className="w-12 h-12 text-netflix-red animate-spin mb-4" />
        <p className="text-zinc-400">Loading your tickets...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-netflix-black flex flex-col items-center justify-center text-white p-6">
        <h1 className="text-3xl font-bold mb-4">Please log in to see your tickets</h1>
        <button
          onClick={() => navigate('/login')}
          className="bg-netflix-red text-white px-6 py-2 rounded-full font-bold hover:bg-red-700 transition-colors"
        >
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-netflix-black text-white pt-24 pb-12 px-4 md:px-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-2 hover:bg-zinc-800 rounded-full transition-colors hover:text-white text-zinc-400">
              <ChevronLeft className="w-8 h-8 md:w-10 md:h-10" />
            </button>
            <div>
              <h1 className="text-4xl font-bold mb-2">My Tickets</h1>
              <p className="text-zinc-400 text-lg">You have {bookings.length} confirmed bookings</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/booking')}
            className="flex items-center gap-2 bg-netflix-red text-white px-4 py-2 rounded-lg font-bold hover:bg-red-700 transition"
          >
            <Ticket className="w-5 h-5" />
            Book More
          </button>
        </header>

        {debugInfo && (
          <div className="bg-zinc-900 border border-yellow-500/50 rounded-xl p-4 mb-8 text-sm font-mono text-zinc-300">
            <h3 className="text-yellow-500 font-bold mb-2">Diagnostic Information:</h3>
            <p>- Searching for User ID: <span className="text-white">{debugInfo.searchingForId || 'UNDEFINED'}</span></p>
            <p>- Total Bookings in Database: <span className="text-white">{debugInfo.foundTotalDbCount}</span></p>
            <p>- Bookings Matching Your ID: <span className="text-white">{debugInfo.foundMatchingCount}</span></p>
          </div>
        )}

        {bookings.length === 0 ? (
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-12 text-center">
            <div className="w-20 h-20 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <Ticket className="w-10 h-10 text-zinc-500" />
            </div>
            <h2 className="text-2xl font-bold mb-2">No tickets yet</h2>
            <p className="text-zinc-400 mb-8 max-w-sm mx-auto">
              Your booked movie tickets will appear here. Start by picking a movie you love!
            </p>
            <button
              onClick={() => navigate('/booking')}
              className="text-netflix-red font-bold hover:underline"
            >
              Explore Movies
            </button>
          </div>
        ) : (
          <div className="grid gap-6">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                onClick={() => navigate(`/booking/ticket/${booking.id}`)}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-zinc-500 transition-all cursor-pointer group flex flex-col md:flex-row shadow-2xl"
              >
                <div className="md:w-1/3 bg-zinc-800 h-48 md:h-auto relative overflow-hidden flex-shrink-0">
                  {booking.moviePoster ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w500${booking.moviePoster}`}
                      alt={booking.movieTitle}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-zinc-600">
                      <Ticket className="w-16 h-16 opacity-50" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex items-end p-6">
                    <h3 className="text-xl font-bold line-clamp-2 drop-shadow-md">{booking.movieTitle}</h3>
                  </div>
                </div>

                <div className="flex-1 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex gap-3 items-center">
                        <div className="bg-green-500/10 text-green-500 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                          Confirmed
                        </div>
                        <span className="text-zinc-500 text-sm font-mono hidden sm:inline">{booking.id.substring(0, 8)}</span>
                      </div>
                      <button
                        onClick={(e) => handleDeleteBooking(booking.id, e)}
                        className="text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 px-3 py-1.5 rounded-full text-xs md:text-sm font-bold transition flex items-center gap-1 border border-transparent hover:border-red-500/30"
                      >
                        Cancel Booking
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-y-4 gap-x-6">
                      <div className="flex items-center gap-3 text-zinc-300">
                        <Calendar className="w-4 h-4 text-netflix-red" />
                        <span className="text-sm font-medium">
                          {new Date(booking.showtime).toLocaleDateString(undefined, {
                            weekday: 'short', month: 'short', day: 'numeric'
                          })}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-zinc-300">
                        <Clock className="w-4 h-4 text-netflix-red" />
                        <span className="text-sm font-medium">
                          {new Date(booking.showtime).toLocaleTimeString(undefined, {
                            hour: '2-digit', minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-zinc-300 col-span-2">
                        <MapPin className="w-4 h-4 text-netflix-red" />
                        <span className="text-sm font-medium truncate">{booking.theaterName}</span>
                      </div>
                      <div className="flex items-center gap-3 text-zinc-300">
                        <Ticket className="w-4 h-4 text-netflix-red" />
                        <span className="text-sm font-medium">{booking.seats.length} Seats: {booking.seats.join(', ')}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-zinc-800 flex items-center justify-between">
                    <span className="text-xl font-bold">₹{booking.totalPrice?.toLocaleString('en-IN')}</span>
                    <div className="flex items-center gap-2 text-netflix-red font-bold group-hover:translate-x-1 transition-transform">
                      View QR Code <ChevronRight className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
