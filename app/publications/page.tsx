'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@supabase/supabase-js'
import { FileText, Download } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function PublicationsPage() {
  const [publications, setPublications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPublications()
  }, [])

  const fetchPublications = async () => {
    try {
      const { data } = await supabase
        .from('publications')
        .select('*')
        .order('published_date', { ascending: false })

      if (data) setPublications(data)
    } catch (error) {
      console.error('Error fetching publications:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="min-h-screen bg-gray-50 py-20">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-smile-charcoal mb-8">Publications</h1>
          <div className="grid gap-6">
            {publications.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-smile-charcoal/60">
                  Publications coming soon.
                </CardContent>
              </Card>
            ) : (
              publications.map((pub) => (
                <Card key={pub.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      {pub.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-smile-charcoal/70 mb-2">{pub.description}</p>
                    <p className="text-sm text-smile-charcoal/50 mb-4">
                      Published: {new Date(pub.published_date).toLocaleDateString()}
                    </p>
                    {pub.file_url && (
                      <a
                        href={pub.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-smile-purple hover:text-smile-green font-semibold"
                      >
                        <Download className="w-4 h-4" />
                        Download
                      </a>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
