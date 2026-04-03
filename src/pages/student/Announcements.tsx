import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'

export default function Announcements() {
  const { user } = useAuth()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [items, setItems] = useState<any[]>([])

  useEffect(() => {
    if (user) {
      fetchAll()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  const fetchAll = async () => {
    // Fetch from announcements table
    const { data: announcements } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false })

    // Fetch from notifications table 
    // where type = 'general' or 'announcement'
    const { data: notifications } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user?.id)
      .in('type', ['general', 'announcement'])
      .order('created_at', { ascending: false })

    // Combine both into one list
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const announcementItems = (announcements || []).map((a: any) => ({
      id: a.id,
      title: a.title,
      description: a.description,
      created_at: a.created_at,
      source: 'announcement'
    }))

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const notificationItems = (notifications || []).map((n: any) => ({
      id: n.id,
      title: n.title,
      description: n.message,
      created_at: n.created_at,
      source: 'notification'
    }))

    // Merge and sort by date
    const combined = [
      ...announcementItems, 
      ...notificationItems
    ].sort((a, b) => 
      new Date(b.created_at).getTime() - 
      new Date(a.created_at).getTime()
    )

    setItems(combined)
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const isNew = (date: any) => {
    const twoDaysAgo = new Date(
      Date.now() - 2 * 24 * 60 * 60 * 1000
    )
    return new Date(date) > twoDaysAgo
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white mb-6">
        Announcements
      </h1>
      {items.length === 0 ? (
        <p className="text-gray-400">
          No announcements yet.
        </p>
      ) : (
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        items.map((item: any) => (
          <div key={`${item.source}-${item.id}`}
            className="bg-gray-800 rounded-lg p-4 mb-4 
            border border-gray-700">
            <div className="flex justify-between 
              items-center mb-2">
              <h2 className="text-white font-bold">
                {item.title}
              </h2>
              <div className="flex gap-2 items-center">
                {isNew(item.created_at) && (
                  <span className="bg-blue-500 text-white 
                    text-xs px-2 py-1 rounded-full">
                    New
                  </span>
                )}
                <span className="text-gray-500 text-sm">
                  {new Date(item.created_at)
                    .toLocaleDateString()}
                </span>
              </div>
            </div>
            <p className="text-gray-400">
              {item.description}
            </p>
          </div>
        ))
      )}
    </div>
  )
}
