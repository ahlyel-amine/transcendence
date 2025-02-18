import PasswordForm from '@/components/settings/PasswordForm'
import { TwoFactorSetup } from '@/components/settings/TwoFactorSetupForm'
import React from 'react'

function SecurityPage() {
  return (
    <div className="grid md:grid-cols-[1fr_400px] gap-6">
      <PasswordForm />
      <TwoFactorSetup/>
    </div>
  )
}

export default SecurityPage
