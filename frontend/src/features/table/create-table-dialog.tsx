import {
  type FormEvent,
  useState,
} from "react"

import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import {
  createTable,
} from "@/shared/api/club"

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


export function CreateTableDialog() {
  const queryClient =
    useQueryClient()

  const [open, setOpen] =
    useState(false)

  const [name, setName] =
    useState("")

  const [hourlyRate, setHourlyRate] =
    useState("")

  const [error, setError] =
    useState("")


  const mutation = useMutation({
    mutationFn: createTable,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["tables"],
      })

      setName("")
      setHourlyRate("")
      setError("")
      setOpen(false)
    },

    onError: () => {
      setError(
        "افزودن میز انجام نشد.",
      )
    },
  })


  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    setError("")

    mutation.mutate({
      name: name.trim(),
      hourly_rate: hourlyRate,
      is_active: true,
    })
  }


  return (
    <>
      <Button
        onClick={() =>
          setOpen(true)
        }
      >
        افزودن میز
      </Button>

      <Dialog
        open={open}
        onOpenChange={setOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              افزودن میز جدید
            </DialogTitle>

            <DialogDescription>
              نام میز و هزینه هر ساعت
              را مشخص کنید.
            </DialogDescription>
          </DialogHeader>

          <form
            className="space-y-5"
            onSubmit={handleSubmit}
          >
            <div
              className="space-y-2"
            >
              <Label htmlFor="table-name">
                نام میز
              </Label>

              <Input
                id="table-name"
                value={name}
                onChange={(event) =>
                  setName(
                    event.target.value,
                  )
                }
                placeholder="مثلاً میز شماره ۱"
                required
              />
            </div>

            <div
              className="space-y-2"
            >
              <Label htmlFor="hourly-rate">
                قیمت هر ساعت
              </Label>

              <Input
                id="hourly-rate"
                type="number"
                min="0"
                value={hourlyRate}
                onChange={(event) =>
                  setHourlyRate(
                    event.target.value,
                  )
                }
                placeholder="مثلاً 150000"
                required
              />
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
                disabled={
                  mutation.isPending
                }
              >
                {mutation.isPending
                  ? "در حال ثبت..."
                  : "ثبت میز"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
