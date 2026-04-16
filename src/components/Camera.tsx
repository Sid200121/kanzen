import { useEffect, useRef, useCallback } from 'react'
import type { Landmark } from '../lib/gestures'

// MediaPipe loaded via CDN in index.html — access via window globals
declare const Hands: any
declare const Camera: any
declare const drawConnectors: any
declare const drawLandmarks: any
declare const HAND_CONNECTIONS: any

interface Props {
  onLandmarks: (landmarks: Landmark[]) => void
  onNoHand: () => void
  jutsuColor: string
  isActivated: boolean
}

export default function CameraFeed({ onLandmarks, onNoHand, jutsuColor, isActivated }: Props) {
  const videoRef     = useRef<HTMLVideoElement>(null)
  const skeletonRef  = useRef<HTMLCanvasElement>(null)
  const feedRef      = useRef<HTMLCanvasElement>(null)
  const handsRef     = useRef<any>(null)
  const cameraRef    = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const handleResults = useCallback((results: any) => {
    const skeleton = skeletonRef.current
    const feed     = feedRef.current
    if (!skeleton || !feed) return

    const W = feed.width
    const H = feed.height

    // Draw mirrored camera feed
    const fCtx = feed.getContext('2d')!
    fCtx.save()
    fCtx.scale(-1, 1)
    fCtx.drawImage(results.image, -W, 0, W, H)
    fCtx.restore()

    // Clear skeleton canvas
    const sCtx = skeleton.getContext('2d')!
    sCtx.clearRect(0, 0, W, H)

    if (!results.multiHandLandmarks?.length) {
      onNoHand()
      return
    }

    const landmarks = results.multiHandLandmarks[0]

    // Draw hand skeleton (mirrored)
    sCtx.save()
    sCtx.scale(-1, 1)
    sCtx.translate(-W, 0)

    drawConnectors(sCtx, landmarks, HAND_CONNECTIONS, {
      color: isActivated ? jutsuColor : 'rgba(255,255,255,0.25)',
      lineWidth: isActivated ? 2.5 : 1.5,
    })
    drawLandmarks(sCtx, landmarks, {
      color: jutsuColor,
      fillColor: isActivated ? jutsuColor : 'rgba(255,255,255,0.4)',
      lineWidth: 1,
      radius: isActivated ? 5 : 3,
    })
    sCtx.restore()

    onLandmarks(landmarks as Landmark[])
  }, [onLandmarks, onNoHand, jutsuColor, isActivated])

  useEffect(() => {
    const video = videoRef.current
    const container = containerRef.current
    if (!video || !container) return

    // Size canvases to container
    const resize = () => {
      const w = container.clientWidth
      const h = container.clientHeight
      if (skeletonRef.current) { skeletonRef.current.width = w; skeletonRef.current.height = h }
      if (feedRef.current)     { feedRef.current.width = w;     feedRef.current.height = h }
    }
    resize()
    window.addEventListener('resize', resize)

    // Init MediaPipe Hands
    const hands = new Hands({
      locateFile: (file: string) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
    })
    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.72,
      minTrackingConfidence: 0.65,
    })
    hands.onResults(handleResults)
    handsRef.current = hands

    // Start camera
    const cam = new Camera(video, {
      onFrame: async () => { await hands.send({ image: video }) },
      width: 1280,
      height: 720,
    })
    cam.start()
    cameraRef.current = cam

    return () => {
      window.removeEventListener('resize', resize)
      cameraRef.current?.stop()
      handsRef.current?.close()
    }
  }, [handleResults])

  return (
    <div ref={containerRef} className="relative w-full h-full bg-black overflow-hidden">
      {/* Hidden video source */}
      <video ref={videoRef} className="absolute opacity-0 pointer-events-none" autoPlay playsInline />

      {/* Camera feed canvas */}
      <canvas ref={feedRef} className="absolute inset-0 w-full h-full" />

      {/* Skeleton overlay */}
      <canvas ref={skeletonRef} className="absolute inset-0 w-full h-full pointer-events-none z-[5]" />
    </div>
  )
}
