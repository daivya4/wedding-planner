import '@testing-library/jest-dom';
// Fix: Import jest globals to make types available to TypeScript.
import { jest } from '@jest/globals';

// Mock global fetch to avoid real network requests in tests
// FIX: Mock a Response-like object to satisfy the fetch type. This resolves the type error
// and makes the mock more accurate for the code under test which uses response.ok.
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    status: 200,
    blob: () => Promise.resolve(new Blob(['fake-image-data'])),
  } as Response)
);


// Mock the global FileReader API
Object.defineProperty(window, 'FileReader', {
  writable: true,
  value: jest.fn().mockImplementation(() => ({
    readAsDataURL: jest.fn(function(this: { onloadend: () => void; result: string }, file: Blob) {
      this.result = 'data:image/png;base64,mocked-base64-string';
      if (this.onloadend) {
        this.onloadend();
      }
    }),
    onloadend: jest.fn(),
  })),
});

// Mock URL.createObjectURL
Object.defineProperty(window.URL, 'createObjectURL', {
  writable: true,
  value: jest.fn(() => 'blob:http://localhost/mock-blob-url'),
});
