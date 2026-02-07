
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

const urlToGenerativePart = async (url: string) => {
    // Use a proxy or server-side fetch if CORS issues arise.
    // For simplicity, we assume direct fetching works or a proxy is configured.
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    const blob = await response.blob();
    const mimeType = blob.type || 'image/jpeg';
    const base64EncodedDataPromise = new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
    return {
        inlineData: { data: await base64EncodedDataPromise, mimeType },
    };
};

export const findPersonInPhoto = async (
  selfieFile: File,
  weddingPhotoUrl: string
): Promise<boolean> => {
  try {
    const selfiePart = await fileToGenerativePart(selfieFile);
    
    // The webContentLink from Drive needs an API key to be accessed.
    // Non-Google URLs (like our mock data from picsum.photos) should be used directly.
    const isGoogleDriveUrl = weddingPhotoUrl.includes('google.com');
    const authenticatedWeddingPhotoUrl = isGoogleDriveUrl
      ? `${weddingPhotoUrl}&key=${process.env.GOOGLE_API_KEY}`
      : weddingPhotoUrl;

    const weddingPhotoPart = await urlToGenerativePart(authenticatedWeddingPhotoUrl);
    
    const prompt = "Is the person in the first image (the selfie) also clearly visible in the second image (the wedding photo)? Respond with only 'yes' or 'no'.";

    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
            parts: [
                selfiePart,
                weddingPhotoPart,
                { text: prompt }
            ]
        },
    });

    const resultText = response.text.trim().toLowerCase();
    return resultText.includes('yes');

  } catch (error) {
    console.error("Error analyzing photo with Gemini API:", error);
    return false;
  }
};
