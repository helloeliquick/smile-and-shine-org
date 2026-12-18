import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { Download } from 'lucide-react'

export function JoinAcademy() {
  const handleDownloadApp = () => {
    // Check if PWA install prompt is available
    if (typeof window !== 'undefined' && (window as any).deferredPrompt) {
      (window as any).deferredPrompt.prompt()
      (window as any).deferredPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          toast.success('App installed successfully!')
        }
        (window as any).deferredPrompt = null
      })
    } else {
      // Fallback: show instructions for manual install
      toast.info('To install: Tap the share button in your browser and select "Add to Home Screen"')
    }
  }

  return (
    <section id="join-academy" className="py-8" style={{backgroundColor: '#309898'}}>
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* LEFT SIDE - Content */}
          <div className="space-y-8">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              Learn from anywhere
            </h2>
            <p className="text-xl text-gray-600 leading-relaxed">
              Install our app on your device for the best learning experience. Works offline and keeps you connected.
            </p>
            
            {/* Download App Button */}
            <button
              onClick={handleDownloadApp}
              className="inline-flex items-center gap-2 bg-white text-gray-900 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors shadow-lg"
            >
              <Download className="h-5 w-5" />
              Download App
            </button>
          </div>

          {/* RIGHT SIDE - Image Space */}
          <div className="relative h-auto max-w-full">
            <img
              src="/boy-with-phone.jpg"
              alt="Student using mobile app"
              className="w-full h-auto object-contain"
              style={{maxWidth: '1200px'}}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
