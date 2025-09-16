import { useState } from 'react'
import AuthModal from '../AuthModal'
import { Button } from '@/components/ui/button'

export default function AuthModalExample() {
  const [isOpen, setIsOpen] = useState(false)
  const [mode, setMode] = useState<'login' | 'register'>('login')

  return (
    <div className="flex gap-4 p-4">
      <Button onClick={() => { setMode('login'); setIsOpen(true) }}>
        Open Login
      </Button>
      <Button onClick={() => { setMode('register'); setIsOpen(true) }}>
        Open Registration
      </Button>
      
      <AuthModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        mode={mode}
        onModeChange={setMode}
      />
    </div>
  )
}