import {
  useState,
} from "react"

import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import {
  endGame,
  type GameSession,
} from "@/shared/api/club"

import {
  formatMoney,
} from "@/shared/lib/format-money"

import {
  Button,
} from "@/shared/ui/button"


interface EndGameButtonProps {
  game: GameSession
}


export function EndGameButton({
  game,
}: EndGameButtonProps) {
  const queryClient =
    useQueryClient()

  const [result, setResult] =
    useState<string | null>(null)

  const [error, setError] =
    useState("")


  const mutation = useMutation({
    mutationFn: () =>
      endGame(game.id),

    onSuccess: async (
      completedGame,
    ) => {
      setResult(
        formatMoney(
          completedGame.final_amount,
        ),
      )

      setError("")

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["tables"],
        }),

        queryClient.invalidateQueries({
          queryKey: [
            "active-games",
          ],
        }),
      ])
    },

    onError: () => {
      setError(
        "پایان بازی انجام نشد.",
      )
    },
  })


  if (result) {
    return (
      <div
        className="
          rounded-lg
          border
          p-3
          text-center
        "
      >
        <p
          className="
            text-sm
            text-muted-foreground
          "
        >
          مبلغ نهایی
        </p>

        <p
          className="
            mt-1
            font-bold
          "
        >
          {result}
        </p>
      </div>
    )
  }


  return (
    <div className="space-y-2">
      <Button
        variant="destructive"
        className="w-full"
        disabled={
          mutation.isPending
        }
        onClick={() =>
          mutation.mutate()
        }
      >
        {mutation.isPending
          ? "در حال پایان..."
          : "پایان بازی"}
      </Button>

      {error && (
        <p
          className="
            text-sm
            text-destructive
          "
        >
          {error}
        </p>
      )}
    </div>
  )
}
