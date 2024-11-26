import PaddleAnim from '@/components/3dAnimations/PaddleAnim'
import React from 'react'

type Props = {}

function Test3D({}: Props) {
  return (
    <div className='w-screen h-screen'>
      <PaddleAnim />
    </div>
  )
}

export default Test3D