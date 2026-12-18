'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { Plus, Trash2, RefreshCw } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function Events() {
  const [loading, setLoading] = useState(true)
  const [events, setEvents] = useState<any[]>([])
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    event_date: '',
    event_time: '',
    location: '',
    event_type: '',
    max_participants: 0,
    registration_deadline: '',
    is_public: true,
    image_url: ''
  })

  useEffect(() => {
    fetchEvents()
  }, [])

  const fetchEvents = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('events')
        .select('*')
        .order('event_date', { ascending: true })

      if (data) setEvents(data)
    } catch (error) {
      toast.error('Failed to load events')
    } finally {
      setLoading(false)
    }
  }

  const addEvent = async () => {
    if (!newEvent.title || !newEvent.event_date) {
      toast.error('Title and date are required')
      return
    }

    try {
      const { error } = await supabase
        .from('events')
        .insert(newEvent)

      if (error) throw error
      toast.success('Event added')
      setNewEvent({
        title: '',
        description: '',
        event_date: '',
        event_time: '',
        location: '',
        event_type: '',
        max_participants: 0,
        registration_deadline: '',
        is_public: true,
        image_url: ''
      })
      fetchEvents()
    } catch (error) {
      toast.error('Failed to add event')
    }
  }

  const updateEvent = async (id: string, updates: any) => {
    try {
      const { error } = await supabase
        .from('events')
        .update(updates)
        .eq('id', id)

      if (error) throw error
      toast.success('Event updated')
      fetchEvents()
    } catch (error) {
      toast.error('Failed to update event')
    }
  }

  const deleteEvent = async (id: string) => {
    try {
      const { error } = await supabase
        .from('events')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Event deleted')
      fetchEvents()
    } catch (error) {
      toast.error('Failed to delete event')
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Events</h2>
          <p className="text-smile-charcoal/60">Manage organization events</p>
        </div>
        <Button onClick={fetchEvents} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Add New Event */}
      <Card>
        <CardHeader>
          <CardTitle>Add New Event</CardTitle>
          <CardDescription>Create a new event</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-3">
              <Label>Event Title</Label>
              <Input
                value={newEvent.title}
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                placeholder="e.g., Annual Fundraiser"
              />
            </div>
            <div className="md:col-span-3">
              <Label>Description</Label>
              <Textarea
                value={newEvent.description}
                onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                rows={3}
                placeholder="Event description..."
              />
            </div>
            <div>
              <Label>Event Date</Label>
              <Input
                type="date"
                value={newEvent.event_date}
                onChange={(e) => setNewEvent({ ...newEvent, event_date: e.target.value })}
              />
            </div>
            <div>
              <Label>Event Time</Label>
              <Input
                type="time"
                value={newEvent.event_time}
                onChange={(e) => setNewEvent({ ...newEvent, event_time: e.target.value })}
              />
            </div>
            <div>
              <Label>Location</Label>
              <Input
                value={newEvent.location}
                onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                placeholder="e.g., Kapenguria Hall"
              />
            </div>
            <div>
              <Label>Event Type</Label>
              <select
                value={newEvent.event_type}
                onChange={(e) => setNewEvent({ ...newEvent, event_type: e.target.value })}
                className="w-full px-3 py-2 rounded border border-gray-300"
              >
                <option value="">Select type</option>
                <option value="fundraiser">Fundraiser</option>
                <option value="awareness">Awareness Campaign</option>
                <option value="training">Training</option>
                <option value="community_meeting">Community Meeting</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <Label>Max Participants</Label>
              <Input
                type="number"
                value={newEvent.max_participants}
                onChange={(e) => setNewEvent({ ...newEvent, max_participants: parseInt(e.target.value) })}
                placeholder="0"
              />
            </div>
            <div>
              <Label>Registration Deadline</Label>
              <Input
                type="date"
                value={newEvent.registration_deadline}
                onChange={(e) => setNewEvent({ ...newEvent, registration_deadline: e.target.value })}
              />
            </div>
            <div className="md:col-span-3">
              <Label>Image URL</Label>
              <Input
                value={newEvent.image_url}
                onChange={(e) => setNewEvent({ ...newEvent, image_url: e.target.value })}
                placeholder="https://example.com/event-image.jpg"
              />
            </div>
            <div className="md:col-span-3 flex items-center gap-4">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={newEvent.is_public}
                  onCheckedChange={(checked) => setNewEvent({ ...newEvent, is_public: checked })}
                />
                <Label>Public Event</Label>
              </div>
            </div>
            <div className="md:col-span-3 flex items-end">
              <Button onClick={addEvent} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Event
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Existing Events */}
      <Card>
        <CardHeader>
          <CardTitle>Existing Events</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Public</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {events.map((event) => (
                <TableRow key={event.id}>
                  <TableCell className="font-medium">{event.title}</TableCell>
                  <TableCell>{new Date(event.event_date).toLocaleDateString()}</TableCell>
                  <TableCell>{event.event_time}</TableCell>
                  <TableCell>{event.location}</TableCell>
                  <TableCell>{event.event_type}</TableCell>
                  <TableCell>
                    <Switch
                      checked={event.is_public}
                      onCheckedChange={(checked) => updateEvent(event.id, { is_public: checked })}
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteEvent(event.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
