import { useEffect, useRef, useState, useCallback } from 'react'
import { STORAGE } from '@/constants'

function buildWsUrl(path) {
  // Use same host as the page so Vite's proxy (dev) and nginx (prod) both work.
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  const base = import.meta.env.VITE_WS_BASE_URL || `${proto}//${window.location.host}`
  return `${base}${path}`
}

export function useDatasetSocket(datasetId, { onMessage } = {}) {
  const [connectionStatus, setConnectionStatus] = useState('idle')
  const wsRef = useRef(null)
  const onMessageRef = useRef(onMessage)
  onMessageRef.current = onMessage

  const connect = useCallback(() => {
    if (!datasetId) return
    const token = localStorage.getItem(STORAGE.ACCESS_TOKEN)
    if (!token) return
    const url = buildWsUrl(`/ws/datasets/${datasetId}/?token=${token}`)
    const ws = new WebSocket(url)
    wsRef.current = ws
    setConnectionStatus('connecting')
    ws.onopen = () => setConnectionStatus('connected')
    ws.onmessage = (e) => {
      try {
        onMessageRef.current?.(JSON.parse(e.data))
      } catch {
        // ignore malformed messages
      }
    }
    ws.onerror = () => setConnectionStatus('error')
    ws.onclose = () => setConnectionStatus('disconnected')
  }, [datasetId])

  const disconnect = useCallback(() => {
    wsRef.current?.close()
    wsRef.current = null
    setConnectionStatus('idle')
  }, [])

  useEffect(() => {
    return () => {
      wsRef.current?.close()
    }
  }, [])

  return { connectionStatus, connect, disconnect }
}
