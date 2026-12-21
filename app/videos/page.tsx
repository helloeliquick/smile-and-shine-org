import { SmileVideoGallery } from '@/components/landing/smile-video-gallery'

export default function VideosPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      <main className="flex-1">
        <SmileVideoGallery />
      </main>
    </div>
  )
}
