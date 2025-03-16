import React, { useRef, useState, useEffect } from "react"
import Image from "next/image"
import { Card } from "@/components/shared/Card"
import { UploadIcon } from "@/components/icons/Icons"

export interface AvatarEditorProps {
  avatar: File | null
  setAvatar: (newAvatar: File | null) => void
  error: string | null
  setError: (error: string | null) => void
  currentAvatarUrl?: string
}

export const AvatarEditor: React.FC<AvatarEditorProps> = ({ 
  avatar, 
  setAvatar, 
  error, 
  setError,
  currentAvatarUrl
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  useEffect(() => {
    if (currentAvatarUrl) {
      setPreviewUrl(currentAvatarUrl)
    }
  }, [currentAvatarUrl])

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError("File size should not exceed 2MB")
        return
      }
      
      setAvatar(file)
      
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string)
      }
      reader.readAsDataURL(file)
      setError(null)
    }
  }

  const handleIconClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <Card className="flex overflow-hidden flex-col flex-1 justify-center items-center px-16 py-16 w-full border-t-4 bg-zinc-500 bg-opacity-10 border-black border-opacity-20 shadow-[0px_4px_0px_rgba(255,255,255,0.2)] text-slate-200 max-md:px-5 max-md:max-w-full">
      <h2>Change Avatar</h2>
      <div className="relative mt-8 w-64 max-w-full aspect-square">
        {previewUrl ? (
          <Image
            src={previewUrl}
            alt="User avatar"
            width={256}
            height={256}
            className="object-contain w-full h-full shadow-[0px_10px_0px_rgba(255,255,255,0.23)]"
          />
        ) : (
          <Image
            src="/images/avatar-placeholder.png"
            alt="User avatar"
            width={256}
            height={256}
            className="object-contain w-full h-full shadow-[0px_10px_0px_rgba(255,255,255,0.23)]"
          />
        )}
        <button type="button" onClick={handleIconClick} className="absolute bottom-0 left-0 m-2 text-slate-200">
          <UploadIcon height={80} width={80} color="wine" />
        </button>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      {error && <p className="text-red text-xl mt-2">{error}</p>}
    </Card>
  )
}