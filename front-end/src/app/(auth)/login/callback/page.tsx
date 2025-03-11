import OAuthCallback from '@/components/auth/CallBack'
import React, { Suspense } from 'react'

function callback() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <OAuthCallback/>
    </Suspense>
  )
}

export default callback
