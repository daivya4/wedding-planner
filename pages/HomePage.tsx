
import React, { useState, useEffect } from 'react';
import { WeddingEvent, Photo } from '../types';
import { CakeIcon, CameraIcon, GiftIcon, MusicalNoteIcon, SunIcon } from '../components/Icon';
import PhotoGallery from '../components/PhotoGallery';
import UploadModal from '../components/UploadModal';
import { listWeddingPhotos, uploadGuestPhoto } from '../services/googleApiService';
import { MOCK_PHOTOS } from '../data/mockData';

const MOCK_EVENTS: WeddingEvent[] = [
  { time: '2:00 PM', title: 'Ceremony', description: 'Witness our vows under the old oak tree.', icon: SunIcon },
  { time: '3:00 PM', title: 'Cocktail Hour', description: 'Mingle and enjoy refreshments on the terrace.', icon: GiftIcon },
  { time: '4:30 PM', title: 'Reception', description: 'Join us for dinner, speeches, and good company.', icon: CakeIcon },
  { time: '7:00 PM', title: 'First Dance', description: 'The start of a lifetime of dancing together.', icon: MusicalNoteIcon },
  { time: '7:30 PM', title: 'Party Time!', description: 'Let\'s celebrate on the dance floor!', icon: CameraIcon },
];

const EventCard: React.FC<{ event: WeddingEvent }> = ({ event }) => (
    <div className="flex items-start space-x-4">
        <div className="flex-shrink-0">
            <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center">
                <event.icon className="w-8 h-8 text-rose-500"/>
            </div>
        </div>
        <div>
            <p className="text-lg font-semibold text-stone-500">{event.time}</p>
            <h3 className="text-2xl font-bold text-stone-800">{event.title}</h3>
            <p className="text-stone-600 mt-1">{event.description}</p>
        </div>
    </div>
);

interface HomePageProps {
  isGoogleSignedIn: boolean;
  onGoogleSignIn: () => void;
  isGoogleApiAvailable: boolean;
}

const HomePage: React.FC<HomePageProps> = ({ isGoogleSignedIn, onGoogleSignIn, isGoogleApiAvailable }) => {
    const [photos, setPhotos] = useState<Photo[]>([]);
    const [isLoadingPhotos, setIsLoadingPhotos] = useState(true);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

    useEffect(() => {
      const fetchPhotos = async () => {
        setIsLoadingPhotos(true);
        if (!isGoogleApiAvailable) {
          setPhotos(MOCK_PHOTOS);
          setIsLoadingPhotos(false);
          return;
        }
        try {
          const drivePhotos = await listWeddingPhotos();
          setPhotos(drivePhotos);
        } catch (error) {
          console.error("Failed to fetch photos from Google Drive", error);
          setPhotos(MOCK_PHOTOS); // Fallback on error
        } finally {
          setIsLoadingPhotos(false);
        }
      };
      fetchPhotos();
    }, [isGoogleApiAvailable]);

    const handleOpenUploadModal = () => {
      if (isGoogleSignedIn) {
        setIsUploadModalOpen(true);
      } else {
        onGoogleSignIn();
      }
    };
    
    const handlePhotoUpload = async (file: File) => {
        try {
            await uploadGuestPhoto(file);
            setIsUploadModalOpen(false);
            // Manually add photo to state for immediate feedback, or re-fetch
            const drivePhotos = await listWeddingPhotos();
            setPhotos(drivePhotos);
        } catch(error) {
            console.error("Failed to upload photo", error);
            // You could show an error message to the user here
        }
    };

  return (
    <>
      {/* Hero Section */}
      <div className="relative h-[60vh] md:h-[80vh] bg-cover bg-center text-white flex items-center justify-center" style={{ backgroundImage: `url('https://picsum.photos/seed/wedding_hero/1920/1080')` }}>
        <div className="absolute inset-0 bg-black opacity-40"></div>
        <div className="relative z-10 text-center p-4">
          <h1 className="text-5xl md:text-8xl font-extrabold tracking-tight">Olivia & Liam</h1>
          <p className="mt-4 text-xl md:text-2xl font-light">ARE GETTING MARRIED</p>
          <p className="mt-2 text-lg md:text-xl font-semibold">October 26, 2024</p>
        </div>
      </div>
      
      <div className="container mx-auto px-6 py-16">
        {/* Schedule Section */}
        <section className="text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-stone-800">Schedule of Events</h2>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-stone-600">Here’s what to expect during our special day. We can't wait to celebrate with you!</p>
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 text-left">
             {MOCK_EVENTS.slice(0, 3).map((event, index) => <EventCard key={index} event={event} />)}
          </div>
           <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-12 text-left md:w-2/3 mx-auto">
             {MOCK_EVENTS.slice(3).map((event, index) => <EventCard key={index} event={event} />)}
          </div>
        </section>

        {/* Photo Gallery Section */}
        <section className="mt-24 text-center">
           <h2 className="text-4xl md:text-5xl font-bold text-stone-800">Our Moments</h2>
           <p className="mt-4 max-w-2xl mx-auto text-lg text-stone-600">A glimpse into our journey together. Share in our joy and add your own photos from the day!</p>
           <button 
             onClick={handleOpenUploadModal}
             disabled={!isGoogleApiAvailable}
             className="mt-6 bg-rose-500 hover:bg-rose-600 disabled:bg-stone-300 disabled:cursor-not-allowed text-white font-bold py-3 px-8 rounded-full focus:outline-none focus:shadow-outline transition-transform transform hover:scale-105 inline-flex items-center space-x-2"
           >
             <CameraIcon className="w-6 h-6"/>
             <span>Contribute Your Photos</span>
           </button>
           {!isGoogleApiAvailable && (
             <p className="text-sm text-amber-600 bg-amber-100 rounded-md p-2 mt-4 max-w-2xl mx-auto">
               Photo contributions are disabled. Google Drive integration is not configured.
             </p>
           )}
           
           {isLoadingPhotos ? (
             <div className="mt-12 text-stone-500">{isGoogleApiAvailable ? 'Loading photos from Google Drive...' : 'Loading demo photos...'}</div>
           ) : (
            <PhotoGallery photos={photos} />
           )}
        </section>
      </div>

       {isUploadModalOpen && (
        <UploadModal 
          onClose={() => setIsUploadModalOpen(false)}
          onUpload={handlePhotoUpload}
        />
      )}
    </>
  );
};

export default HomePage;
