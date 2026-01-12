import React, { createContext, useContext, useState } from 'react';

type PhotoContextValue = {
  photoUri: string | null;
  setPhotoUri: (uri: string | null) => void;
};

const PhotoContext = createContext<PhotoContextValue | undefined>(undefined);

export function PhotoProvider({ children }: { children: React.ReactNode }) {
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  return <PhotoContext.Provider value={{ photoUri, setPhotoUri }}>{children}</PhotoContext.Provider>;
}

export function usePhoto() {
  const ctx = useContext(PhotoContext);
  if (!ctx) {
    throw new Error('usePhoto must be used within a PhotoProvider');
  }
  return ctx;
}
