import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { XP, LEVELS, levelForXp } from '../data/achievements.js'
import { projects, skills, contact } from '../data/content.js'

const PROJECT_COUNT = projects.length
const CERT_COUNT = skills.certs.length
const CONTACT_COUNT = contact.links.length
const MAX_LEVEL = LEVELS[LEVELS.length - 1].level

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
      visitedProjectIds: [],
      visitedCertIds: [],
      clickedContactIds: [],
      resumeDownloaded: false,
      unlockedAchievements: [],
      xp: 0,
      toastQueue: [],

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
          get().gainXp(XP.ZONE_VISIT)
          get().unlockAchievement(`${zoneId}_visited`)
        }
      },

      exitZone: () => set({ activeZoneId: null, activeItemId: null }),

      registerMovement: () => get().unlockAchievement('first_steps'),

      viewProject: (itemId) => {
        if (get().visitedProjectIds.includes(itemId)) return
        set((s) => ({ visitedProjectIds: [...s.visitedProjectIds, itemId] }))
        get().gainXp(XP.PROJECT_VIEW)
        if (get().visitedProjectIds.length >= PROJECT_COUNT) {
          get().unlockAchievement('all_projects_viewed')
        }
      },

      viewCert: (certId) => {
        if (get().visitedCertIds.includes(certId)) return
        set((s) => ({ visitedCertIds: [...s.visitedCertIds, certId] }))
        get().gainXp(XP.CERT_VIEW)
        if (get().visitedCertIds.length >= CERT_COUNT) {
          get().unlockAchievement('all_certs_viewed')
        }
      },

      clickContact: (linkId) => {
        if (get().clickedContactIds.includes(linkId)) return
        set((s) => ({ clickedContactIds: [...s.clickedContactIds, linkId] }))
        get().gainXp(XP.CONTACT_CLICK)
        if (get().clickedContactIds.length >= CONTACT_COUNT) {
          get().unlockAchievement('fully_connected')
        }
      },

      downloadResume: () => {
        if (get().resumeDownloaded) return
        set({ resumeDownloaded: true })
        get().gainXp(XP.RESUME_DOWNLOAD)
        get().unlockAchievement('resume_downloaded')
      },

      gainXp: (amount) => {
        const before = levelForXp(get().xp).level
        set((s) => ({ xp: s.xp + amount }))
        const after = levelForXp(get().xp).level
        if (after >= MAX_LEVEL && before < MAX_LEVEL) {
          get().unlockAchievement('max_level')
        }
      },

      unlockAchievement: (id) => {
        if (get().unlockedAchievements.includes(id)) return
        set((s) => ({
          unlockedAchievements: [...s.unlockedAchievements, id],
          toastQueue: [...s.toastQueue, id],
        }))
      },

      dismissToast: () => set((s) => ({ toastQueue: s.toastQueue.slice(1) })),
    }),
    {
      name: 'aish-portfolio-save',
      partialize: (s) => ({
        mode: s.mode,
        hasChosenMode: s.hasChosenMode,
        isMuted: s.isMuted,
        visitedZones: s.visitedZones,
        visitedProjectIds: s.visitedProjectIds,
        visitedCertIds: s.visitedCertIds,
        clickedContactIds: s.clickedContactIds,
        resumeDownloaded: s.resumeDownloaded,
        unlockedAchievements: s.unlockedAchievements,
        xp: s.xp,
      }),
    }
  )
)
