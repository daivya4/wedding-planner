// Fix: Import jest globals to make types available to TypeScript.
import { jest, describe, beforeEach, it, expect } from '@jest/globals';
import { findPersonInPhoto } from '../services/geminiService';
import { GoogleGenAI } from '@google/genai';

// Mock the entire @google/genai library
jest.mock('@google/genai', () => {
  const mockGenerateContent = jest.fn();
  return {
    GoogleGenAI: jest.fn().mockImplementation(() => ({
      models: {
        generateContent: mockGenerateContent,
      },
    })),
  };
});

// Get a typed mock of the generateContent function
// FIX: Cast the mock result value to 'any' to bypass the TypeScript error about 'models' not existing on 'unknown'.
const mockGenerateContent = ((GoogleGenAI as jest.Mock).mock.results[0].value as any).models.generateContent;

describe('geminiService', () => {
  beforeEach(() => {
    // Clear mock history before each test
    mockGenerateContent.mockClear();
    (global.fetch as jest.Mock).mockClear();
  });

  const mockFile = new File(['selfie'], 'selfie.png', { type: 'image/png' });
  const mockWeddingPhotoUrl = 'https://example.com/wedding.jpg';

  it('should return true when the model responds with "yes"', async () => {
    mockGenerateContent.mockResolvedValue({
      text: '  yes  ',
    });

    const result = await findPersonInPhoto(mockFile, mockWeddingPhotoUrl);

    expect(result).toBe(true);
    expect(mockGenerateContent).toHaveBeenCalledTimes(1);
    const calledWith = mockGenerateContent.mock.calls[0][0];
    expect(calledWith.model).toBe('gemini-3-flash-preview');
    expect(calledWith.contents.parts.length).toBe(3);
  });

  it('should return false when the model responds with "no"', async () => {
    mockGenerateContent.mockResolvedValue({
      text: 'no, not the same person',
    });

    const result = await findPersonInPhoto(mockFile, mockWeddingPhotoUrl);

    expect(result).toBe(false);
  });

  it('should return false when the model response does not contain "yes"', async () => {
    mockGenerateContent.mockResolvedValue({
      text: 'cannot determine',
    });

    const result = await findPersonInPhoto(mockFile, mockWeddingPhotoUrl);

    expect(result).toBe(false);
  });

  it('should handle API errors gracefully and return false', async () => {
    mockGenerateContent.mockRejectedValue(new Error('API Failure'));
    
    // Suppress console.error for this test
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const result = await findPersonInPhoto(mockFile, mockWeddingPhotoUrl);

    expect(result).toBe(false);
    expect(consoleErrorSpy).toHaveBeenCalledWith("Error analyzing photo with Gemini API:", expect.any(Error));
    
    consoleErrorSpy.mockRestore();
  });
});
