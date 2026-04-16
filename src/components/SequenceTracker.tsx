import { useRef, useCallback } from 'react'
import type { JutsuConfig } from '../lib/jutsuConfig'
import type { Landmark } from '../lib/gestures'
import { detectGesture } from '../lib/gestures'
import { playStepConfirm, playReset, JUTSU_SOUNDS } from '../lib/soundEngine'

export interface SequenceState {
  currentStep: number
  totalSteps: number
  lastGesture: string
  activated: boolean
}

interface Options {
  jutsu: JutsuConfig
  onStepComplete: (step: number) => void
  onActivated: () => void
  onReset: () => void
}

export function useSequenceTracker({ jutsu, onStepComplete, onActivated, onReset }: Options) {
  const stepRef        = useRef(0)
  const holdStartRef   = useRef<number | null>(null)
  const lastGestureRef = useRef<string>('unknown')
  const timeoutRef     = useRef<ReturnType<typeof setTimeout> | null>(null)
  const activatedRef   = useRef(false)

  const resetSequence = useCallback(() => {
    stepRef.current = 0
    holdStartRef.current = null
    activatedRef.current = false
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    playReset()
    onReset()
  }, [onReset])

  const scheduleTimeout = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    if (stepRef.current > 0) {
      timeoutRef.current = setTimeout(resetSequence, jutsu.timeoutMs)
    }
  }, [jutsu.timeoutMs, resetSequence])

  const processLandmarks = useCallback((landmarks: Landmark[]) => {
    if (activatedRef.current) return

    const gesture = detectGesture(landmarks)
    lastGestureRef.current = gesture

    const step = jutsu.steps[stepRef.current]
    if (!step) return

    if (gesture === step.gesture) {
      if (holdStartRef.current === null) {
        holdStartRef.current = Date.now()
        scheduleTimeout()
      }

      const heldFor = Date.now() - holdStartRef.current
      if (heldFor >= step.holdMs) {
        // Step complete!
        holdStartRef.current = null
        stepRef.current += 1
        playStepConfirm()
        onStepComplete(stepRef.current)
        scheduleTimeout()

        if (stepRef.current >= jutsu.steps.length) {
          // ACTIVATED!
          activatedRef.current = true
          if (timeoutRef.current) clearTimeout(timeoutRef.current)
          JUTSU_SOUNDS[jutsu.id]?.()
          onActivated()
          // Auto-reset after 5s so user can try again
          setTimeout(() => {
            stepRef.current = 0
            activatedRef.current = false
            onReset()
          }, 5000)
        }
      }
    } else {
      // Different gesture — reset hold timer but don't reset sequence
      if (gesture !== 'unknown') {
        holdStartRef.current = null
      }
    }
  }, [jutsu, onStepComplete, onActivated, onReset, scheduleTimeout])

  const getState = useCallback((): SequenceState => ({
    currentStep: stepRef.current,
    totalSteps: jutsu.steps.length,
    lastGesture: lastGestureRef.current,
    activated: activatedRef.current,
  }), [jutsu.steps.length])

  return { processLandmarks, resetSequence, getState }
}
