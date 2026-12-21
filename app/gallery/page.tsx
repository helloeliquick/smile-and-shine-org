import { SmilePhotoGallery } from '@/components/landing/smile-photo-gallery'

export default function GalleryPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      <main className="flex-1">
        <SmilePhotoGallery />
      </main>
    </div>
  )
}
