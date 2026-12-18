'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Moon, Sun } from 'lucide-react'

export function HighContrastMode() {
  const [isHighContrast, setIsHighContrast] = useState(false)

  useEffect(() => {
    // Check for saved preference
    const saved = localStorage.getItem('high-contrast-mode')
    if (saved === 'true') {
      setIsHighContrast(true)
      document.documentElement.classList.add('high-contrast')
    }
  }, [])

  const toggleHighContrast = () => {
    const newValue = !isHighContrast
    setIsHighContrast(newValue)
    
    if (newValue) {
      document.documentElement.classList.add('high-contrast')
      localStorage.setItem('high-contrast-mode', 'true')
    } else {
      document.documentElement.classList.remove('high-contrast')
      localStorage.setItem('high-contrast-mode', 'false')
    }
  }

  return (
    <Button
      onClick={toggleHighContrast}
      variant="outline"
      size="sm"
      aria-label={isHighContrast ? 'Disable high contrast mode' : 'Enable high contrast mode'}
      title={isHighContrast ? 'Disable high contrast mode' : 'Enable high contrast mode'}
    >
      {isHighContrast ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      <span className="sr-only">High Contrast</span>
    </Button>
  )
}

// Add CSS for high contrast mode
export function HighContrastStyles() {
  return (
    <style jsx global>{`
      .high-contrast {
        --background: 0 0% 0%;
        --foreground: 0 0% 100%;
        --card: 0 0% 10%;
        --card-foreground: 0 0% 100%;
        --primary: 0 0% 100%;
        --primary-foreground: 0 0% 0%;
        --secondary: 0 0% 20%;
        --secondary-foreground: 0 0% 100%;
        --muted: 0 0% 20%;
        --muted-foreground: 0 0% 80%;
        --accent: 0 0% 30%;
        --accent-foreground: 0 0% 100%;
        --border: 0 0% 50%;
        --input: 0 0% 50%;
        --ring: 0 0% 100%;
      }
      
      .high-contrast * {
        border-color: hsl(var(--border)) !important;
      }
      
      .high-contrast button,
      .high-contrast a,
      .high-contrast input,
      .high-accent select {
        border: 2px solid hsl(var(--border)) !important;
      }
      
      .high-contrast button:focus,
      .high-contrast a:focus,
      .high-contrast input:focus,
      .high-contrast select:focus {
        outline: 3px solid hsl(var(--ring));
        outline-offset: 2px;
      }
    `}</style>
  )
}
