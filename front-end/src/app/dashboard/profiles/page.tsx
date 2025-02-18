"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import UserProfile from "@/types/UserProfile"
import { useFakeProfiles } from "@/store/Fake/Profile"
import { ScrollableContents } from "@/components/shared/ScrolContents"
import Search from "@/components/dashboard/sidebar/search/search"
import Avatar from "@/components/shared/Avatar"
import { useProfile } from "@/store/profileStore"


export default function ProfileListPage() {
  const [profiles, setProfiles] = useState<UserProfile[]>([])
  const { listAllProfiles } = useFakeProfiles() // Use this for fake data
  // const { listAllProfiles } = useProfile();

  useEffect(() => {
    const fetchProfiles = async () => {
      const result = await listAllProfiles();
      if (result.success) {
        setProfiles(result.profiles || []);
      } else {
        console.error("Failed to fetch profiles:", result);
      }
    };

    fetchProfiles();
  }, [listAllProfiles]);


  return (
      <div className="bg-[#58406b] p-6 w-full h-full">
        <div className="flex justify-center items-center gap-4 p-4">
        <Search className=" justify-center items-center "/>
        </div>
        <ScrollableContents className="h-[calc(100vh-200px)]">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {profiles.map((profile) => (
                <div  key={profile.user} className="bg-[#3d3048] p-4  hover:bg-[#4a3a5a] transition-colors">
                  <Avatar profile={profile} className=" mx-auto mb-2" size="xl" borderClassName="border-4 border-green" />
                  <h3 className="font-pixel text-lg text-[#ffffff] text-center">{profile.display_name}</h3>
                  <p className="font-pixel text-sm text-[#9c94aa] text-center">Level {profile.level}</p>
                  <p className="font-pixel text-sm text-[#73b06f] text-center">{profile.rank}</p>
                </div>
            ))}
          </div>
        </ScrollableContents>
      </div>
  )
}

