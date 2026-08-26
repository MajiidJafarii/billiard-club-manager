import {
  useEffect,
  useState,
} from "react"


function calculateSeconds(
  startedAt: string,
) {
  const started =
    new Date(startedAt).getTime()

  const now = Date.now()

  return Math.max(
    0,
    Math.floor(
      (now - started) / 1000,
    ),
  )
}


function formatDuration(
  totalSeconds: number,
) {
  const hours = Math.floor(
    totalSeconds / 3600,
  )

  const minutes = Math.floor(
    (totalSeconds % 3600) / 60,
  )

  const seconds =
    totalSeconds % 60

  return [
    hours,
    minutes,
    seconds,
  ]
    .map((value) =>
      value
        .toString()
        .padStart(2, "0")
    )
    .join(":")
}


export function useElapsedTime(
  startedAt: string,
) {
  const [seconds, setSeconds] =
    useState(
      calculateSeconds(startedAt),
    )

  useEffect(() => {
    const interval =
      window.setInterval(
        () => {
          setSeconds(
            calculateSeconds(
              startedAt,
            ),
          )
        },
        1000,
      )

    return () => {
      window.clearInterval(
        interval,
      )
    }
  }, [startedAt])

  return formatDuration(
    seconds,
  )
}
