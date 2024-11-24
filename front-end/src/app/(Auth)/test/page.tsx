"use client";

import React from 'react'
import "../auth.css";
import Image from "next/image";
import InputField from '@/components/Form/inputFields';


const page = () => {
  return (
      <div className='flex flex-col h-screen justify-center items-center bg-yellow'>
            <h1 className='flex flex-row  align-middle text-background m-20' style={{ fontSize: '80px' }}>Welp dont forgir again</h1>
        <div className='right-0  absolute'>
        <Image
            src='/images/auth/flag.svg'
            alt='flag'
            width={200}
            height={200}
            className='mx-auto rotate-180'
            />
        </div>
        <div className='left-0  absolute'>
        <Image
            src='/images/auth/flag.svg'
            alt='flag'
            width={200}
            height={200}
            className='mx-auto'
            />
        </div>
        <div className='flex w-[60%] h-[40%]'>
        <div className='flex bg-background  flex-col justify-center p-6 space-y-6 items-center w-[50%]'>
        <div className="mb-12">

        <Image
            src="/images/Logo.svg"
            alt="Logo"
            width={100}
            height={100}
            className="mx-auto"
          />
          </div>
          <div className="w-full max-w-xs space-y-3">
          <InputField
            className="mb-2"
            id="username"
            type="text"
            placeholder="Username"
          />
          </div>
        </div>
        <div className='flex bg-background justify-center items-center w-[50%]'>
        <Image
            src="/images/key.svg"
            alt="Logo"
            width={300}
            height={418}
            className="mx-auto"
          />
        </div>
        <div className='flex justify-center relative items-center w-[10%]'>
            <Image
            src='/images/auth/flag.svg'
            alt='flag'
            width={100}
            height={100}
            />
        </div>
        </div>
    </div>
  )
}

export default page
