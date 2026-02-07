
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { User, Photo } from '../types';
import PhotoGallery from '../components/PhotoGallery';
import { findPersonInPhoto } from '../services/geminiService';
import { listWeddingPhotos } from '../services/googleApiService';
import { ArrowUpTrayIcon, SparklesIcon, MagnifyingGlassIcon } from '../components/Icon';
import { MOCK_PHOTOS } from '../data/mockData';

const MyPhotosPage: React.FC<{ user: User | null, isGoogleApiAvailable: boolean }> = ({ user, isGoogleApiAvailable }) => {
  const [selfie, setSelfie] = useState<File | null>(null);
  const [selfiePreview, setSelfiePreview] = useState<string | null>(null);
  const [foundPhotos, setFoundPhotos] = useState<Photo[]>([]);
  const [isSearching, setIsSearching] = useState<false | 'scanned' | 'searching' | 'done'>('scanned');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [allWeddingPhotos, setAllWeddingPhotos] = useState<Photo[]>([]);
  const [isLoadingWeddingPhotos, setIsLoadingWeddingPhotos] = useState(true);

  useEffect(() => {
    const fetchPhotos = async () => {
      setIsLoadingWeddingPhotos(true);
      if (!isGoogleApiAvailable) {
        setAllWeddingPhotos(MOCK_PHOTOS);
        setIsLoadingWeddingPhotos(false);
        return;
      }
      try {
        const photos = await listWeddingPhotos();
        setAllWeddingPhotos(photos);
      } catch (e) {
        setError("Could not load wedding photos from Google Drive. Using demo photos instead.");
        setAllWeddingPhotos(MOCK_PHOTOS);
        console.error(e);
      } finally {
        setIsLoadingWeddingPhotos(false);
      }
    };
    fetchPhotos();
  }, [isGoogleApiAvailable]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelfie(file);
      setSelfiePreview(URL.createObjectURL(file));
      setError(null);
      setFoundPhotos([]);
      setIsSearching('scanned');
    }
  };

  const handleSearch = useCallback(async () => {
    if (!selfie) {
      setError("Please upload a selfie first.");
      return;
    }
    if(isLoadingWeddingPhotos || allWeddingPhotos.length === 0){
        setError("Wedding photos are still loading or unavailable. Please try again in a moment.");
        return;
    }
    
    setIsSearching('searching');
    setProgress(0);
    setFoundPhotos([]);
    setError(null);

    let processedCount = 0;
    const totalPhotos = allWeddingPhotos.length;

    const promises = allWeddingPhotos.map((photo) =>
      findPersonInPhoto(selfie, photo.webContentLink)
        .then(isMatch => {
          if (isMatch) {
            setFoundPhotos(prevPhotos => [...prevPhotos, photo]);
          }
        })
        .catch(e => {
          console.error(`Failed to process photo ${photo.id}`, e);
        })
        .finally(() => {
          processedCount++;
          setProgress((processedCount / totalPhotos) * 100);
        })
    );

    await Promise.all(promises);
    
    setIsSearching('done');
  }, [selfie, allWeddingPhotos, isLoadingWeddingPhotos]);

  const renderContent = () => {
    if (isLoadingWeddingPhotos) {
        return <p className="text-center text-stone-500">{isGoogleApiAvailable ? "Loading wedding gallery from Google Drive..." : "Loading demo wedding gallery..."}</p>
    }

    if (isSearching === 'searching') {
      return (
        <div className="text-center">
            <h3 className="text-2xl font-bold text-stone-700">AI is searching for you...</h3>
            <p className="text-stone-500 mt-2">This may take a minute. Please wait.</p>
            <div className="w-full bg-stone-200 rounded-full h-2.5 mt-6">
                <div className="bg-rose-500 h-2.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
            </div>
            <p className="mt-2 text-sm font-semibold text-rose-600">{Math.round(progress)}% Complete</p>
            {foundPhotos.length > 0 && 
                <p className="mt-4 text-lg text-green-600 animate-pulse">{foundPhotos.length} photo(s) found so far!</p>
            }
        </div>
      );
    }
    
    if(isSearching === 'done'){
         return (
             <>
                <h2 className="text-3xl font-bold text-center mb-4">
                  {foundPhotos.length > 0 ? `We found you in ${foundPhotos.length} photos!` : 'No photos found'}
                </h2>
                <p className="text-center text-stone-600 mb-8">
                    {foundPhotos.length > 0 
                        ? 'Here is your personalized gallery from the wedding.' 
                        : 'We couldn\'t find a clear match in the gallery. Try uploading a different, clearer selfie.'}
                </p>
                {foundPhotos.length > 0 && <PhotoGallery photos={foundPhotos} />}
             </>
         );
    }

    return (
        <div className="text-center">
            <h3 className="text-2xl font-bold text-stone-700">Ready to find your moments?</h3>
            <p className="text-stone-500 mt-2">Upload a clear selfie and our AI will scan the wedding gallery for you.</p>
            {error && <p className="text-red-500 mt-4">{error}</p>}
            <button 
                onClick={handleSearch} 
                disabled={!selfie || isLoadingWeddingPhotos}
                className="mt-8 bg-rose-500 hover:bg-rose-600 disabled:bg-stone-300 text-white font-bold py-4 px-10 rounded-full focus:outline-none focus:shadow-outline transition-all transform hover:scale-105 inline-flex items-center space-x-3 text-lg"
            >
                <MagnifyingGlassIcon className="w-6 h-6"/>
                <span>Start Search</span>
            </button>
        </div>
    );

  };

  return (
    <div className="container mx-auto px-6 py-16">
      {!isGoogleApiAvailable && (
        <div className="text-sm text-center text-amber-600 bg-amber-100 rounded-md p-3 mb-12 max-w-3xl mx-auto">
          <strong>Demo Mode:</strong> The full photo gallery is unavailable because Google Drive integration is not configured. You are searching through a smaller set of sample photos.
        </div>
      )}
      <div className="text-center mb-12">
        <SparklesIcon className="w-12 h-12 mx-auto text-rose-400" />
        <h1 className="text-4xl md:text-5xl font-bold text-stone-800 mt-4">
          Hello, {user?.username || 'Guest'}!
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-stone-600">
          This is your personal photo finder. Let's uncover your memories from our special day.
        </p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
        <div className="lg:col-span-1 bg-white p-8 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-bold text-stone-800 mb-4">1. Upload Your Selfie</h2>
            <div 
                className="w-full h-64 border-2 border-dashed border-stone-300 rounded-lg flex items-center justify-center text-center text-stone-500 cursor-pointer hover:border-rose-400 hover:bg-rose-50 transition-colors"
                onClick={() => fileInputRef.current?.click()}
            >
                {selfiePreview ? (
                    <img src={selfiePreview} alt="Selfie preview" className="w-full h-full object-cover rounded-lg" />
                ) : (
                    <div className="flex flex-col items-center">
                        <ArrowUpTrayIcon className="w-10 h-10 mb-2"/>
                        <span>Click to upload a photo</span>
                        <span className="text-xs mt-1">(A clear, forward-facing photo works best)</span>
                    </div>
                )}
            </div>
            <input 
                type="file" 
                accept="image/*"
                ref={fileInputRef} 
                onChange={handleFileChange}
                className="hidden" 
            />
            {selfie && <p className="text-sm text-center mt-2 text-green-600 truncate">Loaded: {selfie.name}</p>}
        </div>

        <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-lg min-h-[20rem] flex flex-col justify-center">
            <h2 className="text-2xl font-bold text-stone-800 mb-4 text-center">2. See Your Results</h2>
            {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default MyPhotosPage;
