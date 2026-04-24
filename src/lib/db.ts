import { db } from './firebase';
import { 
  collection, 
  addDoc, 
  doc, 
  getDoc, 
  getDocs,
  query,
  where,
  deleteDoc,
  setDoc,
  updateDoc, 
  serverTimestamp 
} from 'firebase/firestore';

export interface BookingData {
  movieId: string;
  movieTitle: string;
  theaterId: string;
  theaterName: string;
  showtime: string;
  seats: string[];
  totalPrice: number;
  showtimeId: string;
  moviePoster?: string;
}

/**
 * Creates a new booking in Firestore and updates the corresponding seat locks to 'booked'.
 */
export async function createBooking(bookingData: BookingData, userId: string) {
  try {
    // 1. Create the booking document
    const bookingRef = await addDoc(collection(db, 'bookings'), {
      userId,
      movieId: bookingData.movieId,
      movieTitle: bookingData.movieTitle,
      theaterId: bookingData.theaterId,
      theaterName: bookingData.theaterName,
      showtime: bookingData.showtime,
      seats: bookingData.seats,
      totalPrice: bookingData.totalPrice,
      moviePoster: bookingData.moviePoster || null,
      status: 'confirmed',
      createdAt: serverTimestamp()
    });

    // 2. Update seat locks to 'booked'
    const updatePromises = bookingData.seats.map((seatId) => {
      const lockRef = doc(db, 'seat_locks', `${bookingData.showtimeId}_${seatId}`);
      return updateDoc(lockRef, { status: 'booked' });
    });
    
    await Promise.all(updatePromises);
    
    return bookingRef.id;
  } catch (error) {
    console.error("Error creating booking:", error);
    throw error;
  }
}

/**
 * Fetches booking details for a given booking ID.
 */
export async function getTicketDetails(bookingId: string) {
  try {
    const docRef = doc(db, 'bookings', bookingId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      return null;
    }
  } catch (error) {
    console.error("Error fetching ticket details:", error);
    throw error;
  }
}

/**
 * Watchlist Methods
 */
export async function addToWatchlist(userId: string, movie: any) {
  try {
    const docId = `${userId}_${movie.id}`;
    const watchlistRef = doc(db, 'watchlist', docId);
    await setDoc(watchlistRef, {
      userId,
      movieId: movie.id,
      movieData: movie,
      addedAt: serverTimestamp()
    });
    return true;
  } catch (error) {
    console.error("Firestore error adding to watchlist, falling back to local:", error);
    try {
      const local = JSON.parse(localStorage.getItem('watchlist_fallback') || '{}');
      local[movie.id] = movie;
      localStorage.setItem('watchlist_fallback', JSON.stringify(local));
      return true;
    } catch(e) {
      return false;
    }
  }
}

export async function removeFromWatchlist(userId: string, movieId: string | number) {
  try {
    // Also remove from local fallback just in case
    const local = JSON.parse(localStorage.getItem('watchlist_fallback') || '{}');
    if (local[movieId]) {
      delete local[movieId];
      localStorage.setItem('watchlist_fallback', JSON.stringify(local));
    }

    const docId = `${userId}_${movieId}`;
    const watchlistRef = doc(db, 'watchlist', docId);
    await deleteDoc(watchlistRef);
    return true;
  } catch (error) {
    console.error("Error removing from watchlist:", error);
    return true; // We always return true to allow UI to update if local storage succeeded 
  }
}

export async function getWatchlist(userId: string) {
  try {
    const q = query(collection(db, 'watchlist'), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    const movies: any[] = [];
    querySnapshot.forEach((doc) => {
      movies.push(doc.data().movieData);
    });
    return movies;
  } catch (error: any) {
    console.error("Error getting watchlist from Firestore, falling back to local:", error.message);
    try {
      const local = JSON.parse(localStorage.getItem('watchlist_fallback') || '{}');
      return Object.values(local);
    } catch(e) {
      return [];
    }
  }
}
