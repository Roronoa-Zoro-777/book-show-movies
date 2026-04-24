import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTicketDetails } from '@/lib/db';
import { QRCodeCanvas } from 'qrcode.react';
import { ChevronLeft, Calendar, Clock, MapPin, Download, Loader2, Home } from 'lucide-react';
import { toPng } from 'html-to-image';

export default function Ticket() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const ticketRef = React.useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (!ticketRef.current || !booking) return;
    
    try {
      setDownloading(true);
      const image = await toPng(ticketRef.current, {
        pixelRatio: 2, 
        backgroundColor: '#18181b', // zinc-900 to match background perfectly
      });
      const link = document.createElement('a');
      link.href = image;
      const safeTitle = (booking.movieTitle || 'Movie').replace(/\s+/g, '-');
      link.download = `ZoroFlix-Ticket-${safeTitle}.png`;
      link.click();
    } catch (err: any) {
      console.error("Error downloading ticket:", err);
      alert(`Failed to download ticket. Please try again. Error: ${err.message || String(err)}`);
    } finally {
      setDownloading(false);
    }
  };

  useEffect(() => {
    const fetchBooking = async () => {
      if (!bookingId) return;
      try {
        const data = await getTicketDetails(bookingId);
        if (data) {
          setBooking(data);
        }
      } catch (error) {
        console.error("Failed to fetch ticket:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBooking();
  }, [bookingId]);


  if (loading) {
    return <div className="min-h-screen bg-netflix-black flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-netflix-red border-t-transparent rounded-full animate-spin"></div>
    </div>;
  }

  if (!booking) {
    return <div className="min-h-screen bg-netflix-black text-white flex items-center justify-center">Ticket not found</div>;
  }

  const showtimeDate = new Date(booking.showtime || new Date());


  return (
    <div className="min-h-screen bg-netflix-black text-white p-6">
      {/* Header */}
      <header className="flex items-center justify-between mb-8 max-w-md mx-auto">
        <button 
          onClick={() => navigate('/', { replace: true })} 
          className="p-2 hover:bg-zinc-800 rounded-full transition-colors flex items-center gap-1 text-sm text-zinc-400 hover:text-white"
          title="Go Home"
        >
          <Home className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold tracking-tight">Zoro<span className="text-netflix-red">Tickets</span></h1>
        <div className="w-10"></div> {/* Spacer */}
      </header>

      <main className="max-w-md mx-auto">
        {/* Ticket Card */}
        <div ref={ticketRef} className="bg-zinc-900 rounded-3xl overflow-hidden border border-zinc-800 relative shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)]">
          
          {/* Top Half */}
          <div className="p-8 pb-10 bg-gradient-to-br from-zinc-800 to-zinc-900">
            <div className="inline-block px-3 py-1 bg-netflix-red/20 text-netflix-red font-bold text-xs rounded-full mb-4 border border-netflix-red/30">
              CONFIRMED
            </div>
            <h2 className="text-3xl font-black mb-6 leading-tight">{booking.movieTitle || 'Movie Title'}</h2>
            
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-zinc-400 mt-0.5" />
                <div>
                  <p className="text-sm text-zinc-400">Date</p>
                  <p className="font-bold">{(!isNaN(showtimeDate.getTime()) ? showtimeDate : new Date()).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-zinc-400 mt-0.5" />
                <div>
                  <p className="text-sm text-zinc-400">Time</p>
                  <p className="font-bold">{(!isNaN(showtimeDate.getTime()) ? showtimeDate : new Date()).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-zinc-400 mt-0.5" />
                <div>
                  <p className="text-sm text-zinc-400">Theater</p>
                  <p className="font-bold">{booking.theaterName || 'Theater'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Perforated Line */}
          <div className="relative h-8 bg-zinc-900 flex items-center justify-between overflow-hidden">
            <div className="w-6 h-6 bg-netflix-black rounded-full absolute -left-3"></div>
            <div className="w-full border-t-2 border-dashed border-zinc-700 mx-4"></div>
            <div className="w-6 h-6 bg-netflix-black rounded-full absolute -right-3"></div>
          </div>

          {/* Bottom Half */}
          <div className="p-8 pt-6 flex flex-col items-center">
            <div className="flex justify-between w-full mb-8">
              <div className="text-center">
                <p className="text-xs text-zinc-400 uppercase tracking-wider mb-1">Seats</p>
                <p className="text-xl font-black text-netflix-red">{Array.isArray(booking.seats) ? booking.seats.join(', ') : (booking.seats || 'N/A')}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-zinc-400 uppercase tracking-wider mb-1">Screen</p>
                <p className="text-xl font-black">1</p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl mb-4">
              <QRCodeCanvas 
                value={`ZOROFLIX-TICKET-${bookingId}`} 
                size={160}
                bgColor="#ffffff"
                fgColor="#000000"
                level="Q"
              />
            </div>
            <p className="text-xs text-zinc-500 font-mono text-center w-full truncate px-4">{bookingId}</p>
          </div>
        </div>

        <button 
          onClick={handleDownload}
          disabled={downloading}
          className="w-full mt-8 py-4 bg-zinc-800 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-zinc-700 transition-colors disabled:opacity-50"
        >
          {downloading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Download className="w-5 h-5" />
          )}
          {downloading ? 'Generating Image...' : 'Download Ticket'}
        </button>

        {/* Post-booking navigation — avoids the history loop */}
        <div className="flex gap-3 mt-4">
          <button
            onClick={() => navigate('/', { replace: true })}
            className="flex-1 py-3 rounded-xl border border-zinc-700 text-sm font-bold text-zinc-300 hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4" />
            Go Home
          </button>
          <button
            onClick={() => navigate('/booking', { replace: true })}
            className="flex-1 py-3 rounded-xl bg-netflix-red text-white text-sm font-bold hover:bg-red-700 transition-colors"
          >
            Book Another
          </button>
        </div>
      </main>
    </div>
  );
}
