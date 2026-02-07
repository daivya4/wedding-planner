

// Fix: Import jest globals to make types available to TypeScript.
import { jest, describe, beforeEach, it, expect } from '@jest/globals';
// FIX: Import jest-dom to extend Jest's matchers with types for '.toBeInTheDocument()', etc.
import '@testing-library/jest-dom';
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import MyPhotosPage from '../pages/MyPhotosPage';
import * as geminiService from '../services/geminiService';
import * as googleApiService from '../services/googleApiService';
import { Photo, User } from '../types';
import { MOCK_PHOTOS } from '../data/mockData';

// Mock the services to control their behavior in tests
jest.mock('../services/geminiService');
jest.mock('../services/googleApiService');

// FIX: Provide specific types for the mocks to resolve 'assignable to never' errors.
const findPersonInPhotoMock = geminiService.findPersonInPhoto as jest.Mock<Promise<boolean>, [File, string]>;
const listWeddingPhotosMock = googleApiService.listWeddingPhotos as jest.Mock<Promise<Photo[]>, []>;

const mockUser: User = { username: 'Guest1' };
const mockFile = new File(['(⌐□_□)'], 'chucknorris.png', { type: 'image/png' });

describe('MyPhotosPage', () => {
  beforeEach(() => {
    findPersonInPhotoMock.mockClear();
    listWeddingPhotosMock.mockClear();
    // Provide a default mock implementation for the photo list
    listWeddingPhotosMock.mockResolvedValue(MOCK_PHOTOS.slice(0, 3));
  });

  it('renders the initial state correctly', async () => {
    render(<MyPhotosPage user={mockUser} isGoogleApiAvailable={true} />);
    
    // Wait for the component to finish loading photos
    await waitFor(() => {
      expect(screen.getByText(`Hello, ${mockUser.username}!`)).toBeInTheDocument();
    });
    
    expect(screen.getByText('1. Upload Your Selfie')).toBeInTheDocument();
    expect(screen.getByText('Ready to find your moments?')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Start Search/i })).toBeDisabled();
  });

  it('allows a user to upload a selfie and enables the search button', async () => {
    render(<MyPhotosPage user={mockUser} isGoogleApiAvailable={true} />);
    await waitFor(() => expect(listWeddingPhotosMock).toHaveBeenCalled());

    const fileInput = screen.getByText(/Click to upload a photo/i).parentElement?.querySelector('input[type="file"]') as HTMLInputElement;

    fireEvent.change(fileInput, { target: { files: [mockFile] } });

    expect(screen.getByAltText('Selfie preview')).toBeInTheDocument();
    expect(screen.getByText(`Loaded: ${mockFile.name}`)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Start Search/i })).toBeEnabled();
  });

  it('shows a loading state with progress while searching', async () => {
    // Mock the API to be slow
    findPersonInPhotoMock.mockImplementation(() => new Promise(resolve => setTimeout(() => resolve(false), 50)));
    
    render(<MyPhotosPage user={mockUser} isGoogleApiAvailable={true} />);
    await waitFor(() => expect(listWeddingPhotosMock).toHaveBeenCalled());

    const fileInput = screen.getByText(/Click to upload a photo/i).parentElement?.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(fileInput, { target: { files: [mockFile] } });

    const searchButton = screen.getByRole('button', { name: /Start Search/i });
    fireEvent.click(searchButton);
    
    expect(screen.getByText('AI is searching for you...')).toBeInTheDocument();

    // Wait for progress to appear and be greater than 0
    await waitFor(() => {
        const progressElement = screen.getByText(/% Complete/);
        const progressValue = parseInt(progressElement.textContent!, 10);
        expect(progressValue).toBeGreaterThan(0);
    });
  });

  it('displays found photos when the search is complete', async () => {
    // Mock to find 2 matches out of 3 photos
    findPersonInPhotoMock.mockResolvedValueOnce(true).mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    
    render(<MyPhotosPage user={mockUser} isGoogleApiAvailable={true} />);
    await waitFor(() => expect(listWeddingPhotosMock).toHaveBeenCalled());
    
    const fileInput = screen.getByText(/Click to upload a photo/i).parentElement?.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(fileInput, { target: { files: [mockFile] } });
    
    fireEvent.click(screen.getByRole('button', { name: /Start Search/i }));
    
    await waitFor(() => {
        expect(screen.getByText('We found you in 2 photos!')).toBeInTheDocument();
    }, { timeout: 3000 });

    const images = screen.getAllByAltText(/Wedding gallery photo/i);
    expect(images).toHaveLength(2);
  });

  it('displays a "not found" message if no photos match', async () => {
    findPersonInPhotoMock.mockResolvedValue(false);
    
    render(<MyPhotosPage user={mockUser} isGoogleApiAvailable={true} />);
    await waitFor(() => expect(listWeddingPhotosMock).toHaveBeenCalled());
    
    const fileInput = screen.getByText(/Click to upload a photo/i).parentElement?.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(fileInput, { target: { files: [mockFile] } });
    
    fireEvent.click(screen.getByRole('button', { name: /Start Search/i }));
    
    await waitFor(() => {
        expect(screen.getByText('No photos found')).toBeInTheDocument();
    });
  });

  it('shows an error message if search is clicked without a selfie', async () => {
    render(<MyPhotosPage user={mockUser} isGoogleApiAvailable={true} />);
    await waitFor(() => expect(listWeddingPhotosMock).toHaveBeenCalled());
    
    const searchButton = screen.getByRole('button', { name: /Start Search/i });
    fireEvent.click(searchButton);
    
    expect(screen.getByText('Please upload a selfie first.')).toBeInTheDocument();
  });
});
