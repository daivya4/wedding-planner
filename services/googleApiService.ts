
import { Photo } from '../types';

const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY || '';
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const PUBLIC_DRIVE_FOLDER_ID = process.env.PUBLIC_DRIVE_FOLDER_ID || '';
const GUEST_UPLOADS_DRIVE_FOLDER_ID = process.env.GUEST_UPLOADS_DRIVE_FOLDER_ID || '';

const SCOPES = 'https://www.googleapis.com/auth/drive.file';

let tokenClient: google.accounts.oauth2.TokenClient | null = null;
// Fix: Add type definitions for the Google Identity Services library
// to resolve the "Cannot find namespace 'google'" error.
declare global {
    namespace google {
        namespace accounts {
            namespace oauth2 {
                interface TokenClient {
                    requestAccessToken: (overrideConfig: { prompt: string; }) => void;
                    callback: (resp: any) => void;
                }
                function initTokenClient(config: {
                    client_id: string;
                    scope: string;
                    callback: '' | ((resp: any) => void);
                }): TokenClient;
                function revoke(token: string, done: () => void): void;
            }
        }
    }
    interface Window {
        gapi: any;
        google: any;
    }
}

/**
 * Initializes the Google API client and the OAuth token client.
 * @param callback - A function to call with `true` on success or `false` on failure.
 */
export const initGoogleClient = (callback: (success: boolean) => void) => {
    if (!GOOGLE_API_KEY || !GOOGLE_CLIENT_ID) {
        console.error(
            'Google API Key or Client ID is missing. Please set environment variables for full functionality. Falling back to demo mode.'
        );
        callback(false);
        return;
    }
    
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
        window.gapi.load('client', async () => {
            try {
                await window.gapi.client.init({
                    apiKey: GOOGLE_API_KEY,
                    discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'],
                });
                
                tokenClient = window.google.accounts.oauth2.initTokenClient({
                    client_id: GOOGLE_CLIENT_ID,
                    scope: SCOPES,
                    callback: '', // Callback is handled by the promise in signIn
                });
                callback(true);
            } catch (error) {
                console.error("Error initializing Google API client:", error);
                callback(false);
            }
        });
    };
    script.onerror = () => {
        console.error('Failed to load Google Sign-In script.');
        callback(false);
    };
    document.body.appendChild(script);
};

export const listenToSignInStatus = (setSignedIn: (isSignedIn: boolean) => void) => {
    // This is a simplified listener. In a real app, you would manage token expiration.
    // For this app, we consider the user "signed in" if they have a token.
    const token = window.gapi.client.getToken();
    setSignedIn(!!token);
};

/**
 * Prompts the user to sign in and authorize the application.
 */
export const signIn = () => {
    return new Promise<void>((resolve, reject) => {
        if (!tokenClient) {
            return reject('Google API client not initialized.');
        }

        const callback = (resp: any) => {
            if (resp.error !== undefined) {
                return reject(resp);
            }
            // In a real app, you would manage this token securely
            resolve();
        };

        tokenClient.callback = callback;
        
        if (window.gapi.client.getToken() === null) {
            tokenClient.requestAccessToken({ prompt: 'consent' });
        } else {
            tokenClient.requestAccessToken({ prompt: '' });
        }
    });
};

/**
 * Signs the user out.
 */
export const signOut = () => {
    const token = window.gapi.client.getToken();
    if (token !== null) {
        window.google.accounts.oauth2.revoke(token.access_token, () => {});
        window.gapi.client.setToken(null);
    }
};

/**
 * Lists all image files from the public wedding photos folder.
 */
export const listWeddingPhotos = async (): Promise<Photo[]> => {
    if (!PUBLIC_DRIVE_FOLDER_ID) {
        console.warn("Public Google Drive folder ID is not set.");
        return [];
    }
    try {
        const response = await window.gapi.client.drive.files.list({
            q: `'${PUBLIC_DRIVE_FOLDER_ID}' in parents and mimeType contains 'image/'`,
            fields: 'files(id, name, thumbnailLink, webContentLink)',
            pageSize: 100
        });
        return response.result.files.map((file: any) => ({ ...file, alt: `Wedding photo: ${file.name}` }));
    } catch (error) {
        console.error("Error listing wedding photos:", error);
        throw error;
    }
};

/**
 * Uploads a photo file to the designated guest uploads folder.
 */
export const uploadGuestPhoto = async (file: File) => {
     if (!GUEST_UPLOADS_DRIVE_FOLDER_ID) {
        throw new Error("Guest uploads Google Drive folder ID is not set.");
    }

    const metadata = {
        name: file.name,
        parents: [GUEST_UPLOADS_DRIVE_FOLDER_ID],
    };

    const formData = new FormData();
    formData.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    formData.append('file', file);

    const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: new Headers({ 'Authorization': `Bearer ${window.gapi.client.getToken().access_token}` }),
        body: formData,
    });

    if (!response.ok) {
        throw new Error('Failed to upload file to Google Drive');
    }

    return response.json();
};
