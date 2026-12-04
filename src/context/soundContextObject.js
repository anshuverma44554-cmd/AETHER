import { createContext, useContext } from 'react'

export const SoundContext = createContext({
  soundEnabled: false,
  toggleSound: () => {},
  playSound: () => {},
  preloadLabSounds: () => {},
})

export function useSound() {
  return useContext(SoundContext)
}
