"use client"
import { useRouter } from 'next/navigation'
import React, { useEffect } from 'react'

type Props = {}

function Pimpon({}: Props) {
  const router = useRouter();

  useEffect(() => {
    router.push('/');
  }, [])

  return (<></>)
}

export default Pimpon