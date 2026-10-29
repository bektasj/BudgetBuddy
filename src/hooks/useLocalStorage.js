import { useEffect, useState } from 'react';

// Benutzerdaten bleiben lokal im aktuellen Browser gespeichert.
export default function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved === null ? (typeof initialValue === 'function' ? initialValue() : initialValue) : JSON.parse(saved);
    } catch {
      return typeof initialValue === 'function' ? initialValue() : initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn('Speichern im Browser fehlgeschlagen:', error);
    }
  }, [key, value]);

  return [value, setValue];
}
