'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { Plus, Trash2, RefreshCw, Upload, X, Image as ImageIcon, Youtube, FileText, Calendar } from 'lucide-react'
import { uploadImage, deleteImage } from '@/lib/upload'
import { useSmileAuth } from '@/contexts/SmileAuthContext'

export default function MediaGallery() {
  const { supabase } = useSmileAuth()
  const [loading, setLoading] = useState(true)
  const [photos, setPhotos] = useState<any[]>([])
  const [videos, setVideos] = useState<any[]>([])
  const [news, setNews] = useState<any[]>([])
  const [events, setEvents] = useState<any[]>([])
  const [stories, setStories] = useState<any[]>([])

  const [newPhoto, setNewPhoto] = useState({ title: '', image_url: '', image_source: 'upload' as 'upload' | 'link' })
  const [newVideo, setNewVideo] = useState({ title: '', video_url: '', video_source: 'youtube' as 'youtube' | 'upload' | 'link', description: '' })
  const [newNews, setNewNews] = useState({ title: '', content: '', image_url: '', image_source: 'upload' as 'upload' | 'link', date: '' })
  const [newEvent, setNewEvent] = useState({ title: '', date: '', location: '', description: '', image_url: '', image_source: 'upload' as 'upload' | 'link' })
  const [newStory, setNewStory] = useState({ title: '', video_url: '', video_source: 'youtube' as 'youtube' | 'upload' | 'link', description: '', date: '' })

  useEffect(() => {
    fetchAllMedia()
  }, [])

  const fetchAllMedia = async () => {
    setLoading(true)
    try {
      const [photosData, videosData, newsData, eventsData, storiesData] = await Promise.all([
        supabase.from('media_photos').select('*').order('created_at', { ascending: false }),
        supabase.from('media_videos').select('*').order('created_at', { ascending: false }),
        supabase.from('media_news').select('*').order('date', { ascending: false }),
        supabase.from('media_events').select('*').order('date', { ascending: false }),
        supabase.from('media_stories').select('*').order('date', { ascending: false }),
      ])

      if (photosData.data) setPhotos(photosData.data)
      if (videosData.data) setVideos(videosData.data)
      if (newsData.data) setNews(newsData.data)
      if (eventsData.data) setEvents(eventsData.data)
      if (storiesData.data) setStories(storiesData.data)
    } catch (error) {
      console.error('Error fetching media:', error)
    } finally {
      setLoading(false)
    }
  }

  const addPhoto = async () => {
    if (!newPhoto.title || !newPhoto.image_url) {
      toast.error('Title and image are required')
      return
    }
    try {
      const { error } = await supabase.from('media_photos').insert({
        title: newPhoto.title,
        image_url: newPhoto.image_url
      })
      if (error) throw error
      toast.success('Photo added')
      setNewPhoto({ title: '', image_url: '', image_source: 'upload' })
      fetchAllMedia()
    } catch (error) {
      console.error('Error adding photo:', error)
      toast.error('Failed to add photo')
    }
  }

  const addVideo = async () => {
    if (!newVideo.title || !newVideo.video_url) {
      toast.error('Title and video URL are required')
      return
    }
    try {
      const { error } = await supabase.from('media_videos').insert({
        title: newVideo.title,
        youtube_url: newVideo.video_url,
        description: newVideo.description
      })
      if (error) throw error
      toast.success('Video added')
      setNewVideo({ title: '', video_url: '', video_source: 'youtube', description: '' })
      fetchAllMedia()
    } catch (error) {
      console.error('Error adding video:', error)
      toast.error('Failed to add video')
    }
  }

  const addNews = async () => {
    if (!newNews.title || !newNews.date) {
      toast.error('Title and date are required')
      return
    }
    try {
      const { error } = await supabase.from('media_news').insert({
        title: newNews.title,
        content: newNews.content,
        image_url: newNews.image_url,
        date: newNews.date
      })
      if (error) throw error
      toast.success('News added')
      setNewNews({ title: '', content: '', image_url: '', image_source: 'upload', date: '' })
      fetchAllMedia()
    } catch (error) {
      console.error('Error adding news:', error)
      toast.error('Failed to add news')
    }
  }

  const addEvent = async () => {
    if (!newEvent.title || !newEvent.date) {
      toast.error('Title and date are required')
      return
    }
    try {
      const { error } = await supabase.from('media_events').insert({
        title: newEvent.title,
        date: newEvent.date,
        location: newEvent.location,
        description: newEvent.description,
        image_url: newEvent.image_url
      })
      if (error) throw error
      toast.success('Event added')
      setNewEvent({ title: '', date: '', location: '', description: '', image_url: '', image_source: 'upload' })
      fetchAllMedia()
    } catch (error) {
      console.error('Error adding event:', error)
      toast.error('Failed to add event')
    }
  }

  const addStory = async () => {
    if (!newStory.title || !newStory.video_url) {
      toast.error('Title and video URL are required')
      return
    }
    try {
      const { error } = await supabase.from('media_stories').insert({
        title: newStory.title,
        youtube_url: newStory.video_url,
        description: newStory.description,
        date: newStory.date
      })
      if (error) throw error
      toast.success('Story added')
      setNewStory({ title: '', video_url: '', video_source: 'youtube', description: '', date: '' })
      fetchAllMedia()
    } catch (error) {
      console.error('Error adding story:', error)
      toast.error('Failed to add story')
    }
  }

  const deleteItem = async (table: string, id: string) => {
    try {
      const { error } = await supabase.from(table).delete().eq('id', id)
      if (error) throw error
      toast.success('Item deleted')
      fetchAllMedia()
    } catch (error) {
      toast.error('Failed to delete item')
    }
  }

  const handleImageUpload = async (file: File, type: 'photo' | 'news' | 'event') => {
    try {
      const url = await uploadImage(file)
      if (type === 'photo') setNewPhoto({ ...newPhoto, image_url: url })
      else if (type === 'news') setNewNews({ ...newNews, image_url: url })
      else if (type === 'event') setNewEvent({ ...newEvent, image_url: url })
      toast.success('Image uploaded successfully')
    } catch (error) {
      toast.error('Failed to upload image')
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Media Gallery</h2>
          <p className="text-smile-charcoal/60">Manage photos, videos, news, events, and stories</p>
        </div>
        <Button onClick={fetchAllMedia} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Tabs defaultValue="photos" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="photos">Photos</TabsTrigger>
          <TabsTrigger value="videos">Videos</TabsTrigger>
          <TabsTrigger value="news">News</TabsTrigger>
          <TabsTrigger value="events">Events</TabsTrigger>
          <TabsTrigger value="stories">Stories</TabsTrigger>
        </TabsList>

        <TabsContent value="photos">
          <Card>
            <CardHeader>
              <CardTitle>Photo Gallery</CardTitle>
              <CardDescription>Upload photos or use external links (Google Drive, etc.)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <Label>Title</Label>
                  <Input
                    value={newPhoto.title}
                    onChange={(e) => setNewPhoto({ ...newPhoto, title: e.target.value })}
                    placeholder="Photo title"
                  />
                </div>
                <div>
                  <Label>Source</Label>
                  <Select value={newPhoto.image_source} onValueChange={(value: 'upload' | 'link') => setNewPhoto({ ...newPhoto, image_source: value, image_url: '' })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="upload">Upload Image</SelectItem>
                      <SelectItem value="link">External Link (Drive, etc.)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-3">
                  {newPhoto.image_source === 'upload' ? (
                    <div>
                      <Label>Upload Image</Label>
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) handleImageUpload(file, 'photo')
                        }}
                      />
                    </div>
                  ) : (
                    <div>
                      <Label>Image URL</Label>
                      <Input
                        value={newPhoto.image_url}
                        onChange={(e) => setNewPhoto({ ...newPhoto, image_url: e.target.value })}
                        placeholder="https://drive.google.com/file/d/..."
                      />
                    </div>
                  )}
                </div>
                <div className="md:col-span-3">
                  <Button onClick={addPhoto} className="w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Photo
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                {photos.map((photo) => (
                  <div key={photo.id} className="relative group">
                    <img src={photo.image_url} alt={photo.title} className="w-full h-32 object-cover rounded-lg" />
                    <button
                      onClick={() => deleteItem('media_photos', photo.id)}
                      className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <p className="text-sm mt-1 truncate">{photo.title}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="videos">
          <Card>
            <CardHeader>
              <CardTitle>Video Gallery</CardTitle>
              <CardDescription>Add YouTube videos, upload, or use external links</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Title</Label>
                  <Input
                    value={newVideo.title}
                    onChange={(e) => setNewVideo({ ...newVideo, title: e.target.value })}
                    placeholder="Video title"
                  />
                </div>
                <div>
                  <Label>Source</Label>
                  <Select value={newVideo.video_source} onValueChange={(value: 'youtube' | 'upload' | 'link') => setNewVideo({ ...newVideo, video_source: value, video_url: '' })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="youtube">YouTube URL</SelectItem>
                      <SelectItem value="upload">Upload Video</SelectItem>
                      <SelectItem value="link">External Link (Drive, etc.)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2">
                  {newVideo.video_source === 'youtube' ? (
                    <div>
                      <Label>YouTube URL</Label>
                      <Input
                        value={newVideo.video_url}
                        onChange={(e) => setNewVideo({ ...newVideo, video_url: e.target.value })}
                        placeholder="https://youtube.com/watch?v=..."
                      />
                    </div>
                  ) : newVideo.video_source === 'upload' ? (
                    <div>
                      <Label>Upload Video</Label>
                      <Input
                        type="file"
                        accept="video/*"
                        disabled
                      />
                      <p className="text-xs text-smile-charcoal/60 mt-1">Video upload coming soon - use YouTube or external link for now</p>
                    </div>
                  ) : (
                    <div>
                      <Label>Video URL</Label>
                      <Input
                        value={newVideo.video_url}
                        onChange={(e) => setNewVideo({ ...newVideo, video_url: e.target.value })}
                        placeholder="https://drive.google.com/file/d/..."
                      />
                    </div>
                  )}
                </div>
                <div className="md:col-span-2">
                  <Label>Description</Label>
                  <Textarea
                    value={newVideo.description}
                    onChange={(e) => setNewVideo({ ...newVideo, description: e.target.value })}
                    rows={2}
                  />
                </div>
                <div className="md:col-span-2">
                  <Button onClick={addVideo} className="w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Video
                  </Button>
                </div>
              </div>
              <Table>
                <TableBody>
                  {videos.map((video) => (
                    <TableRow key={video.id}>
                      <TableCell className="font-medium">{video.title}</TableCell>
                      <TableCell>
                        <a href={video.youtube_url} target="_blank" rel="noopener noreferrer" className="text-smile-purple hover:underline flex items-center gap-1">
                          <Youtube className="w-4 h-4" />
                          Watch
                        </a>
                      </TableCell>
                      <TableCell>
                        <Button variant="destructive" size="sm" onClick={() => deleteItem('media_videos', video.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="news">
          <Card>
            <CardHeader>
              <CardTitle>News & Updates</CardTitle>
              <CardDescription>Manage news articles with images</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Title</Label>
                  <Input
                    value={newNews.title}
                    onChange={(e) => setNewNews({ ...newNews, title: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Date</Label>
                  <Input
                    type="date"
                    value={newNews.date}
                    onChange={(e) => setNewNews({ ...newNews, date: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2">
                  <Label>Content</Label>
                  <Textarea
                    value={newNews.content}
                    onChange={(e) => setNewNews({ ...newNews, content: e.target.value })}
                    rows={3}
                  />
                </div>
                <div>
                  <Label>Image Source</Label>
                  <Select value={newNews.image_source} onValueChange={(value: 'upload' | 'link') => setNewNews({ ...newNews, image_source: value, image_url: '' })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="upload">Upload Image</SelectItem>
                      <SelectItem value="link">External Link (Drive, etc.)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2">
                  {newNews.image_source === 'upload' ? (
                    <div>
                      <Label>Upload Image</Label>
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) handleImageUpload(file, 'news')
                        }}
                      />
                    </div>
                  ) : (
                    <div>
                      <Label>Image URL</Label>
                      <Input
                        value={newNews.image_url}
                        onChange={(e) => setNewNews({ ...newNews, image_url: e.target.value })}
                        placeholder="https://drive.google.com/file/d/..."
                      />
                    </div>
                  )}
                </div>
                <div className="md:col-span-2">
                  <Button onClick={addNews} className="w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add News
                  </Button>
                </div>
              </div>
              <Table>
                <TableBody>
                  {news.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.title}</TableCell>
                      <TableCell>{item.date}</TableCell>
                      <TableCell>
                        <Button variant="destructive" size="sm" onClick={() => deleteItem('media_news', item.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="events">
          <Card>
            <CardHeader>
              <CardTitle>Events</CardTitle>
              <CardDescription>Manage organization events with images</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Title</Label>
                  <Input
                    value={newEvent.title}
                    onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Date</Label>
                  <Input
                    type="date"
                    value={newEvent.date}
                    onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Location</Label>
                  <Input
                    value={newEvent.location}
                    onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Image Source</Label>
                  <Select value={newEvent.image_source} onValueChange={(value: 'upload' | 'link') => setNewEvent({ ...newEvent, image_source: value, image_url: '' })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="upload">Upload Image</SelectItem>
                      <SelectItem value="link">External Link (Drive, etc.)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2">
                  {newEvent.image_source === 'upload' ? (
                    <div>
                      <Label>Upload Image</Label>
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) handleImageUpload(file, 'event')
                        }}
                      />
                    </div>
                  ) : (
                    <div>
                      <Label>Image URL</Label>
                      <Input
                        value={newEvent.image_url}
                        onChange={(e) => setNewEvent({ ...newEvent, image_url: e.target.value })}
                        placeholder="https://drive.google.com/file/d/..."
                      />
                    </div>
                  )}
                </div>
                <div className="md:col-span-2">
                  <Label>Description</Label>
                  <Textarea
                    value={newEvent.description}
                    onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                    rows={2}
                  />
                </div>
                <div className="md:col-span-2">
                  <Button onClick={addEvent} className="w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Event
                  </Button>
                </div>
              </div>
              <Table>
                <TableBody>
                  {events.map((event) => (
                    <TableRow key={event.id}>
                      <TableCell className="font-medium">{event.title}</TableCell>
                      <TableCell>{event.date}</TableCell>
                      <TableCell>{event.location}</TableCell>
                      <TableCell>
                        <Button variant="destructive" size="sm" onClick={() => deleteItem('media_events', event.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stories">
          <Card>
            <CardHeader>
              <CardTitle>Stories from Communities</CardTitle>
              <CardDescription>Add community stories with videos</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Title</Label>
                  <Input
                    value={newStory.title}
                    onChange={(e) => setNewStory({ ...newStory, title: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Video Source</Label>
                  <Select value={newStory.video_source} onValueChange={(value: 'youtube' | 'upload' | 'link') => setNewStory({ ...newStory, video_source: value, video_url: '' })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="youtube">YouTube URL</SelectItem>
                      <SelectItem value="upload">Upload Video</SelectItem>
                      <SelectItem value="link">External Link (Drive, etc.)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2">
                  {newStory.video_source === 'youtube' ? (
                    <div>
                      <Label>YouTube URL</Label>
                      <Input
                        value={newStory.video_url}
                        onChange={(e) => setNewStory({ ...newStory, video_url: e.target.value })}
                        placeholder="https://youtube.com/watch?v=..."
                      />
                    </div>
                  ) : newStory.video_source === 'upload' ? (
                    <div>
                      <Label>Upload Video</Label>
                      <Input
                        type="file"
                        accept="video/*"
                        disabled
                      />
                      <p className="text-xs text-smile-charcoal/60 mt-1">Video upload coming soon - use YouTube or external link for now</p>
                    </div>
                  ) : (
                    <div>
                      <Label>Video URL</Label>
                      <Input
                        value={newStory.video_url}
                        onChange={(e) => setNewStory({ ...newStory, video_url: e.target.value })}
                        placeholder="https://drive.google.com/file/d/..."
                      />
                    </div>
                  )}
                </div>
                <div>
                  <Label>Date</Label>
                  <Input
                    type="date"
                    value={newStory.date}
                    onChange={(e) => setNewStory({ ...newStory, date: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2">
                  <Label>Description</Label>
                  <Textarea
                    value={newStory.description}
                    onChange={(e) => setNewStory({ ...newStory, description: e.target.value })}
                    rows={2}
                  />
                </div>
                <div className="md:col-span-2">
                  <Button onClick={addStory} className="w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Story
                  </Button>
                </div>
              </div>
              <Table>
                <TableBody>
                  {stories.map((story) => (
                    <TableRow key={story.id}>
                      <TableCell className="font-medium">{story.title}</TableCell>
                      <TableCell>{story.date}</TableCell>
                      <TableCell>
                        <a href={story.youtube_url} target="_blank" rel="noopener noreferrer" className="text-smile-purple hover:underline flex items-center gap-1">
                          <Youtube className="w-4 h-4" />
                          Watch
                        </a>
                      </TableCell>
                      <TableCell>
                        <Button variant="destructive" size="sm" onClick={() => deleteItem('media_stories', story.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
