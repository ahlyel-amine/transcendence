"use client"

import UserProfile from "@/types/UserProfile"
import { atom, useAtom } from "jotai"
import { useEffect, useMemo } from "react"
import { Rank } from "@/types/Match"


// Fake data generation functions
const generateFakeProfile = (): UserProfile => ({
  user: 1,
  display_name: "Test User",
  username: "testuser",
  avatar: "https://api.dicebear.com/6.x/pixel-art/svg?seed=test-user&backgroundColor=d1d4f9",
  xp: 4500,
  level: 5,
  rank: "bronze" as Rank,
  xp_progress: "60%",
  xp_to_next_level: "1000",
  win_streak: 0
})

const generateFakeProfiles = (count: number): UserProfile[] => {
  return Array.from({ length: count }, (_, i) => ({
    user: i + 1,
    display_name: `User${i + 1}`,
    username: `User${i + 1}`,
    avatar: `https://api.dicebear.com/6.x/pixel-art/svg?seed=user-${i + 1}&backgroundColor=${["d1d4f9", "b6e3f4", "c0aede", "ffd5dc"][i % 4]}`,
    xp: Math.floor(Math.random() * 10000),
    level: Math.floor(Math.random() * 100) + 1,
    rank: ['bronze', 'silver', 'gold', 'platinum', 'diamond', 'radiant', 'unranked'][i % 4] as Rank,
    xp_progress: `${Math.floor(Math.random() * 100)}`,
    xp_to_next_level: (Math.floor(Math.random() * 2000) + 500).toString(),
    win_streak: Math.floor(Math.random() * 10),
  }))
}

const fakeUserProfileAtom = atom<UserProfile | null>(null)

export function useFakeProfiles() {
  const [userProfile, setUserProfile] = useAtom(fakeUserProfileAtom)

  // Simulated API call delay
  const simulateDelay = () => new Promise((resolve) => setTimeout(resolve, 500))

  const fetchFakeUserProfile = async () => {
    await simulateDelay()
    const profile = generateFakeProfile()
    setUserProfile(profile)
    return profile
  }

  useEffect(() => {
    if (!userProfile) {
      fetchFakeUserProfile()
    }
  }, [userProfile , fetchFakeUserProfile])

  const updateFakeUserProfile = async (profileData: Partial<UserProfile>) => {
    await simulateDelay()
    const updatedProfile = { ...userProfile, ...profileData } as UserProfile
    setUserProfile(updatedProfile)
    return { success: true, profile: updatedProfile }
  }

  const deleteFakeUserProfile = async () => {
    await simulateDelay()
    setUserProfile(null)
    return { success: true }
  }

  const listAllProfiles = useMemo(
    () => async () => {
      await simulateDelay()
      return {
        success: true,
        profiles: generateFakeProfiles(100),
      }
    },
    [],
  )

  const getFakeUserProfileById = async (id: string) => {
    await simulateDelay()
    const profiles = generateFakeProfiles(100)
    const profile = profiles.find(p => p.display_name === id) || null
    return { success: !!profile, profile }
  }

  return {
    userProfile,
    fetchFakeUserProfile,
    updateFakeUserProfile,
    deleteFakeUserProfile,
    listAllProfiles,
    getFakeUserProfileById
  }
}

