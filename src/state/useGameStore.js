import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// The single source of truth shared between React (HUD, modals, Classic
// Mode) and Phaser (WorldScene collision callbacks, update loop). Phaser
// scene code calls useGameStore.getState().enterZone(...) directly since
// it lives outside React's render cycle.
export const useGameStore = create(
  persist(
    (set, get) => ({
      mode: 'classic',
      hasChosenMode: false,
      isMuted: false,
      activeZoneId: null,
      activeItemId: null,
      nearbyZoneId: null,
      nearbyLabel: null,
      visitedZones: [],
      unlockedAchievements: [],
      xp: 0,

      setMode: (mode) => set({ mode, hasChosenMode: true }),

      toggleMute: () => set((s) => ({ isMuted: !s.isMuted })),

      setNearby: (zoneId, label) => {
        const s = get()
        if (s.nearbyZoneId === zoneId && s.nearbyLabel === label) return
        set({ nearbyZoneId: zoneId, nearbyLabel: label })
      },

      enterZone: (zoneId, itemId = null) => {
        set({ activeZoneId: zoneId, activeItemId: itemId })
        if (!get().visitedZones.includes(zoneId)) {
          set((s) => ({ visitedZones: [...s.visitedZones, zoneId] }))
        }
      },

      exitZone: () => set({ activeZoneId: null, activeItemId: null }),

      gainXp: (amount) => set((s) => ({ xp: s.xp + amount })),

      unlockAchievement: (id) => {
        if (!get().unlockedAchievements.includes(id)) {
          set((s) => ({ unlockedAchievements: [...s.unlockedAchievements, id] }))
        }
      },
    }),
    {
      name: 'aish-portfolio-save',
      partialize: (s) => ({
        mode: s.mode,
        hasChosenMode: s.hasChosenMode,
        isMuted: s.isMuted,
        visitedZones: s.visitedZones,
        unlockedAchievements: s.unlockedAchievements,
        xp: s.xp,
      }),
    }
  )
)
