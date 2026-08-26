import {
  type FormEvent,
  useState,
} from "react"

import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import {
  startGame,
  type BilliardTable,
} from "@/shared/api/club"

import {
  formatMoney,
} from "@/shared/lib/format-money"

import {
  Button,
} from "@/shared/ui/button"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog"

import {
  Input,
} from "@/shared/ui/input"

import {
  Label,
} from "@/shared/ui/label"


interface Props {
  table: BilliardTable
}


export function StartGameDialog({
  table,
}: Props) {
  const queryClient =
    useQueryClient()

  const [open, setOpen] =
    useState(false)

  const [
    customerName,
    setCustomerName,
  ] = useState("")

  const [
    playerCount,
    setPlayerCount,
  ] = useState("2")

  const [error, setError] =
    useState("")


  const mutation =
    useMutation({
      mutationFn:
        startGame,

      onSuccess:
        async () => {
          await Promise.all([
            queryClient
              .invalidateQueries({
                queryKey: [
                  "tables",
                ],
              }),

            queryClient
              .invalidateQueries({
                queryKey: [
                  "active-games",
                ],
              }),
          ])

          setCustomerName("")
          setPlayerCount("2")
          setError("")
          setOpen(false)
        },

      onError: () => {
        setError(
          "شروع بازی انجام نشد.",
        )
      },
    })


  function submit(
    event:
      FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    setError("")

    mutation.mutate({
      table_id:
        table.id,

      customer_name:
        customerName.trim(),

      player_count:
        Number(
          playerCount,
        ),
    })
  }


  return (
    <>
      <Button
        className="w-full"
        onClick={() =>
          setOpen(true)
        }
      >
        شروع بازی
      </Button>

      <Dialog
        open={open}
        onOpenChange={setOpen}
      >
        <DialogContent
          className="
            fixed
            left-1/2
            top-1/2
            z-[100]
            w-[calc(100%-2rem)]
            max-w-md
            -translate-x-1/2
            -translate-y-1/2
          "
        >
          <DialogHeader>
            <DialogTitle>
              شروع بازی
            </DialogTitle>

            <DialogDescription>
              {table.name}
              {" · "}
              {formatMoney(
                table.hourly_rate,
              )}
              {" در ساعت"}
            </DialogDescription>
          </DialogHeader>

          <form
            className="space-y-5"
            onSubmit={submit}
          >
            <div
              className="space-y-2"
            >
              <Label
                htmlFor="customer-name"
              >
                نام مشتری
              </Label>

              <Input
                id="customer-name"
                autoFocus
                value={
                  customerName
                }
                onChange={
                  (event) =>
                    setCustomerName(
                      event
                        .target
                        .value,
                    )
                }
                placeholder="مثلاً علی"
                required
              />
            </div>

            <div
              className="space-y-2"
            >
              <Label
                htmlFor="player-count"
              >
                تعداد بازیکن
              </Label>

              <Input
                id="player-count"
                type="number"
                min="1"
                value={
                  playerCount
                }
                onChange={
                  (event) =>
                    setPlayerCount(
                      event
                        .target
                        .value,
                    )
                }
                required
              />
            </div>

            <div
              className="
                rounded-lg
                bg-muted
                p-3
                text-sm
              "
            >
              <div>
                ۱ نفر → تخفیف
              </div>

              <div>
                ۲ نفر → نرخ عادی
              </div>

              <div>
                ۳ نفر و بیشتر
                → اضافه هزینه
              </div>
            </div>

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

            <DialogFooter>
              <Button
                type="submit"
                className="w-full"
                disabled={
                  mutation
                    .isPending
                }
              >
                {mutation
                  .isPending
                  ? "در حال شروع..."
                  : "شروع بازی"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
