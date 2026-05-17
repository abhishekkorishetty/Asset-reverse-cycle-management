import { useEffect, useState } from 'react'
import { hoursElapsed } from '../utils/formatDate.js'
import { SLA_VALIDATION_HOURS } from '../utils/constants.js'

/**
 * useSLATimer — returns live hours elapsed and breach status for a ticket
 * @param {string} createdAt
 * @param {string} status
 */
export function useSLATimer(createdAt, status) {
  const [elapsed, setElapsed] = useState(() => hoursElapsed(createdAt))
  const isBreach = status === 'AWAITING_VALIDATION' && elapsed >= SLA_VALIDATION_HOURS

  useEffect(() => {
    if (status !== 'AWAITING_VALIDATION') return
    const interval = setInterval(() => {
      setElapsed(hoursElapsed(createdAt))
    }, 60_000) // update every minute
    return () => clearInterval(interval)
  }, [createdAt, status])

  return {
    elapsed,
    isBreach,
    remaining: Math.max(0, SLA_VALIDATION_HOURS - elapsed),
    percentage: Math.min(100, (elapsed / SLA_VALIDATION_HOURS) * 100),
  }
}
