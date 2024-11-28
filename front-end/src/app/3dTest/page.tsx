import PaddleAnim from '@/components/3dAnimations/PaddleAnim'
import React from 'react'
type Props = {}
function Test3D({}: Props) {
  return (
    <div className='md:flex hidden'>
      <PaddleAnim />
    </div>
  )
}
export default Test3D