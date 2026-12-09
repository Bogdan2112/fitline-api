import { useImage } from 'expo-image';
import { createContext, useContext } from 'react';

const classArtwork = require('../assets/figma/2c33004f-df1b-48d4-8966-a9546dab372b.jpg');
const ClassArtworkContext = createContext(classArtwork);

export function ClassArtworkProvider({ children }) {
  const image = useImage(classArtwork, { maxWidth: 1320, maxHeight: 1320 });
  return <ClassArtworkContext.Provider value={image || classArtwork}>{children}</ClassArtworkContext.Provider>;
}

export function useClassArtwork() {
  return useContext(ClassArtworkContext);
}
