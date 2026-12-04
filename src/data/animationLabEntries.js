import { CORE_LAB_ENTRIES } from './labPromptsCore.js'
import { OPTICS_FLUID_LAB_ENTRIES } from './labPromptsOpticsFluid.js'
import { SPATIAL_LAB_ENTRIES } from './labPromptsSpatial.js'

export const ANIMATION_LAB_FILTERS = [
  { id: 'all', label: 'All Craft (15)' },
  { id: 'core', label: 'Core System (5)' },
  { id: 'optics', label: 'Optics & Glass (3)' },
  { id: 'fluid', label: 'Fluid & Motion (4)' },
  { id: 'spatial', label: 'Type & Spatial (3)' },
]

export const ANIMATION_LAB_ENTRIES = [
  ...CORE_LAB_ENTRIES.slice(0, 4), // 01 - 04
  ...OPTICS_FLUID_LAB_ENTRIES.slice(0, 5), // 05 - 09
  ...SPATIAL_LAB_ENTRIES, // 10 - 13
  OPTICS_FLUID_LAB_ENTRIES[5], // 14 Liquid Glass
  CORE_LAB_ENTRIES[4], // 15 Scroll Reveal
]
