'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@supabase/supabase-js'
import { Calendar, Clock } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function NewsPage() {
  const [news, setNews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchNews()
  }, [])

  const fetchNews = async () => {
    try {
      const { data } = await supabase
        .from('news')
        .select('*')
        .order('published_date', { ascending: false })

      if (data) setNews(data)
    } catch (error) {
      console.error('Error fetching news:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="min-h-screen bg-gray-50 py-20">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-smile-charcoal mb-8">News and Updates</h1>
          <div className="grid gap-6">
            {news.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-smile-charcoal/60">
                  News and updates coming soon.
                </CardContent>
              </Card>
            ) : (
              news.map((item) => (
                <Card key={item.id}>
                  <CardHeader>
                    <CardTitle>{item.title}</CardTitle>
                    <div className="flex items-center gap-4 text-sm text-smile-charcoal/60">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {new Date(item.published_date).toLocaleDateString()}
                      </span>
                      {item.category && <span>• {item.category}</span>}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-smile-charcoal/70 mb-4">{item.content}</p>
                    {item.image_url && (
                      <img
                        src={item.image_url}
                        alt={item.title}
                        className="w-full h-48 object-cover rounded-lg mb-4"
                      />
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
