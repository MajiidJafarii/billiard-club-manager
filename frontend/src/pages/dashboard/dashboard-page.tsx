import {
  type FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react"

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import {
  useNavigate,
} from "react-router-dom"

import {
  endGame,
  getActiveGames,
  getGameHistory,
  getPricingSettings,
  getRevenueReport,
  getTables,
  updatePricingSettings,
  updateTable,
  type BilliardTable,
  type GameSession,
  type PricingSettings,
} from "@/shared/api/club"

import {
  useAuthUsersMeRetrieve,
} from "@/shared/api/generated/api"

import {
  formatMoney,
} from "@/shared/lib/format-money"

import {
  Button,
} from "@/shared/ui/button"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card"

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

import {
  clearTokens,
} from "@/features/auth/model/token-storage"

import {
  CreateTableDialog,
} from "@/features/table/create-table-dialog"

import {
  StartGameDialog,
} from "@/features/game/start-game-dialog"


function formatPersianDateTime(
  value: string | null | undefined,
) {
  if (!value) {
    return "-"
  }

  return new Intl.DateTimeFormat(
    "fa-IR-u-ca-persian",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    },
  ).format(
    new Date(value),
  )
}


function formatPersianDate(
  value: string,
) {
  return new Intl.DateTimeFormat(
    "fa-IR-u-ca-persian",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
    },
  ).format(
    new Date(value),
  )
}


function formatDuration(
  totalSeconds: number,
) {
  const hours =
    Math.floor(
      totalSeconds / 3600,
    )

  const minutes =
    Math.floor(
      (
        totalSeconds % 3600
      ) / 60,
    )

  const seconds =
    totalSeconds % 60

  return [
    hours,
    minutes,
    seconds,
  ]
    .map(
      (value) =>
        String(value).padStart(
          2,
          "0",
        ),
    )
    .join(":")
}


function durationSeconds(
  startedAt: string,
  endedAt?: string | null,
) {
  const start =
    new Date(
      startedAt,
    ).getTime()

  const end =
    endedAt
      ? new Date(
          endedAt,
        ).getTime()
      : Date.now()

  return Math.max(
    0,
    Math.floor(
      (
        end - start
      ) / 1000,
    ),
  )
}


function useLiveClock(
  startedAt?: string,
) {
  const [now, setNow] =
    useState(
      Date.now(),
    )

  useEffect(() => {
    if (!startedAt) {
      return
    }

    const interval =
      window.setInterval(
        () => {
          setNow(
            Date.now(),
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

  if (!startedAt) {
    return {
      seconds: 0,
      text: "00:00:00",
    }
  }

  const seconds =
    Math.max(
      0,
      Math.floor(
        (
          now
          - new Date(
            startedAt,
          ).getTime()
        ) / 1000,
      ),
    )

  return {
    seconds,
    text:
      formatDuration(
        seconds,
      ),
  }
}


function Row({
  label,
  value,
  ltr = false,
}: {
  label: string
  value: string
  ltr?: boolean
}) {
  return (
    <div
      className="
        flex
        items-start
        justify-between
        gap-5
      "
    >
      <span
        className="
          text-sm
          text-muted-foreground
        "
      >
        {label}
      </span>

      <strong
        dir={
          ltr
            ? "ltr"
            : undefined
        }
        className="
          text-left
          text-sm
        "
      >
        {value}
      </strong>
    </div>
  )
}


function PricingDialog({
  pricing,
}: {
  pricing?: PricingSettings
}) {
  const queryClient =
    useQueryClient()

  const [open, setOpen] =
    useState(false)

  const [
    soloDiscount,
    setSoloDiscount,
  ] = useState("0")

  const [
    groupSurcharge,
    setGroupSurcharge,
  ] = useState("0")


  function openDialog() {
    setSoloDiscount(
      pricing
        ?.solo_discount_percent
        ?? "0",
    )

    setGroupSurcharge(
      pricing
        ?.group_surcharge_percent
        ?? "0",
    )

    setOpen(true)
  }


  const mutation =
    useMutation({
      mutationFn: () =>
        updatePricingSettings({
          solo_discount_percent:
            soloDiscount,

          group_surcharge_percent:
            groupSurcharge,
        }),

      onSuccess:
        async () => {
          await queryClient
            .invalidateQueries({
              queryKey: [
                "pricing",
              ],
            })

          setOpen(false)
        },
    })


  function submit(
    event:
      FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    mutation.mutate()
  }


  return (
    <>
      <Button
        variant="outline"
        onClick={
          openDialog
        }
      >
        تنظیمات قیمت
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
            max-w-md
            -translate-x-1/2
            -translate-y-1/2
          "
        >
          <DialogHeader>
            <DialogTitle>
              تنظیمات قیمت‌گذاری
            </DialogTitle>

            <DialogDescription>
              تغییرات فقط روی
              بازی‌های جدید اعمال
              می‌شوند.
            </DialogDescription>
          </DialogHeader>

          <form
            className="space-y-5"
            onSubmit={submit}
          >
            <div
              className="space-y-2"
            >
              <Label>
                تخفیف بازی
                تک‌نفره (%)
              </Label>

              <Input
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={
                  soloDiscount
                }
                onChange={
                  (event) =>
                    setSoloDiscount(
                      event
                        .target
                        .value,
                    )
                }
                required
              />
            </div>

            <div
              className="space-y-2"
            >
              <Label>
                اضافه هزینه
                ۳ نفر و بیشتر (%)
              </Label>

              <Input
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={
                  groupSurcharge
                }
                onChange={
                  (event) =>
                    setGroupSurcharge(
                      event
                        .target
                        .value,
                    )
                }
                required
              />
            </div>

            <DialogFooter>
              <Button
                type="submit"
                disabled={
                  mutation
                    .isPending
                }
              >
                ذخیره
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}


function EditTableDialog({
  table,
}: {
  table: BilliardTable
}) {
  const queryClient =
    useQueryClient()

  const [open, setOpen] =
    useState(false)

  const [name, setName] =
    useState(
      table.name,
    )

  const [
    hourlyRate,
    setHourlyRate,
  ] =
    useState(
      table.hourly_rate,
    )

  const [
    isActive,
    setIsActive,
  ] =
    useState(
      table.is_active,
    )


  function show() {
    setName(
      table.name,
    )

    setHourlyRate(
      table.hourly_rate,
    )

    setIsActive(
      table.is_active,
    )

    setOpen(true)
  }


  const mutation =
    useMutation({
      mutationFn: () =>
        updateTable(
          table.id,
          {
            name:
              name.trim(),

            hourly_rate:
              hourlyRate,

            is_active:
              isActive,
          },
        ),

      onSuccess:
        async () => {
          await queryClient
            .invalidateQueries({
              queryKey: [
                "tables",
              ],
            })

          setOpen(false)
        },
    })


  return (
    <>
      <Button
        variant="outline"
        className="w-full"
        onClick={show}
      >
        ویرایش میز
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
            max-w-md
            -translate-x-1/2
            -translate-y-1/2
          "
        >
          <DialogHeader>
            <DialogTitle>
              ویرایش میز
            </DialogTitle>

            <DialogDescription>
              قیمت جدید روی
              بازی فعال فعلی
              اثر نمی‌گذارد.
            </DialogDescription>
          </DialogHeader>

          <div
            className="space-y-5"
          >
            <div
              className="space-y-2"
            >
              <Label>
                نام میز
              </Label>

              <Input
                value={name}
                onChange={
                  (event) =>
                    setName(
                      event
                        .target
                        .value,
                    )
                }
              />
            </div>

            <div
              className="space-y-2"
            >
              <Label>
                قیمت ساعتی
              </Label>

              <Input
                type="number"
                min="0"
                value={
                  hourlyRate
                }
                onChange={
                  (event) =>
                    setHourlyRate(
                      event
                        .target
                        .value,
                    )
                }
              />
            </div>

            <label
              className="
                flex
                items-center
                gap-3
                rounded-lg
                border
                p-3
              "
            >
              <input
                type="checkbox"
                checked={
                  isActive
                }
                onChange={
                  (event) =>
                    setIsActive(
                      event
                        .target
                        .checked,
                    )
                }
              />

              میز فعال باشد
            </label>

            <DialogFooter>
              <Button
                onClick={() =>
                  mutation
                    .mutate()
                }
                disabled={
                  mutation
                    .isPending
                }
              >
                ذخیره تغییرات
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}


function GameInvoice({
  game,
  onClose,
}: {
  game: GameSession
  onClose: () => void
}) {
  const seconds =
    durationSeconds(
      game.started_at,
      game.ended_at,
    )

  return (
    <div
      className="
        fixed
        inset-0
        z-[9999]
        flex
        items-center
        justify-center
        bg-black/70
        p-4
        backdrop-blur-sm
      "
    >
      <div
        className="
          max-h-[90vh]
          w-full
          max-w-lg
          overflow-y-auto
          rounded-2xl
          border
          bg-background
          shadow-2xl
        "
      >
        <div
          className="
            border-b
            p-6
          "
        >
          <p
            className="
              text-sm
              font-medium
              text-emerald-600
            "
          >
            بازی با موفقیت
            پایان یافت
          </p>

          <h2
            className="
              mt-1
              text-2xl
              font-bold
            "
          >
            صورتحساب بازی
          </h2>
        </div>

        <div
          className="
            space-y-4
            p-6
          "
        >
          <Row
            label="مشتری"
            value={
              game.customer_name
            }
          />

          <Row
            label="میز"
            value={
              game.table_name
            }
          />

          <Row
            label="تعداد بازیکن"
            value={
              String(
                game.player_count,
              )
            }
          />

          <Row
            label="شروع"
            value={
              formatPersianDateTime(
                game.started_at,
              )
            }
          />

          <Row
            label="پایان"
            value={
              formatPersianDateTime(
                game.ended_at,
              )
            }
          />

          <Row
            label="مدت دقیق"
            value={
              formatDuration(
                seconds,
              )
            }
            ltr
          />

          <Row
            label="نرخ پایه"
            value={
              formatMoney(
                game
                  .hourly_rate_snapshot,
              )
            }
          />

          <Row
            label="تخفیف تک‌نفره"
            value={
              `${game.solo_discount_snapshot}٪`
            }
          />

          <Row
            label="اضافه هزینه گروهی"
            value={
              `${game.group_surcharge_snapshot}٪`
            }
          />

          <Row
            label="نرخ مؤثر"
            value={
              formatMoney(
                game
                  .effective_hourly_rate,
              )
            }
          />

          <div
            className="
              mt-6
              rounded-2xl
              bg-primary/10
              p-6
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
              قابل پرداخت
            </p>

            <p
              className="
                mt-2
                text-4xl
                font-black
              "
            >
              {formatMoney(
                game.final_amount,
              )}
            </p>

            <p
              className="
                mt-2
                text-xs
                text-muted-foreground
              "
            >
              محاسبه دقیق توسط
              Django بر اساس
              ثانیه‌های واقعی بازی
            </p>
          </div>

          <Button
            size="lg"
            className="w-full"
            onClick={onClose}
          >
            بستن صورتحساب
          </Button>
        </div>
      </div>
    </div>
  )
}


function TableCard({
  table,
  game,
  isManager,
  onCompleted,
}: {
  table: BilliardTable
  game?: GameSession
  isManager: boolean
  onCompleted:
    (
      game: GameSession,
    ) => void
}) {
  const queryClient =
    useQueryClient()

  const clock =
    useLiveClock(
      game?.started_at,
    )


  const liveAmount =
    game
      ? Math.round(
          Number(
            game
              .effective_hourly_rate,
          )
          * clock.seconds
          / 3600,
        )
      : 0


  const endMutation =
    useMutation({
      mutationFn: () =>
        endGame(
          game!.id,
        ),

      onSuccess:
        async (
          completed,
        ) => {
          /*
           * مهم:
           * صورتحساب در Dashboard
           * ذخیره می‌شود، نه داخل کارت.
           * بنابراین با آزاد شدن میز
           * از بین نمی‌رود.
           */
          onCompleted(
            completed,
          )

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

            queryClient
              .invalidateQueries({
                queryKey: [
                  "game-history",
                ],
              }),

            queryClient
              .invalidateQueries({
                queryKey: [
                  "revenue",
                ],
              }),
          ])
        },
    })


  return (
    <Card>
      <CardHeader>
        <div
          className="
            flex
            items-center
            justify-between
          "
        >
          <CardTitle>
            {table.name}
          </CardTitle>

          <span
            className={
              game
                ? "font-bold text-red-500"
                : table.is_active
                  ? "font-bold text-emerald-600"
                  : "text-muted-foreground"
            }
          >
            {game
              ? "مشغول"
              : table.is_active
                ? "آزاد"
                : "غیرفعال"}
          </span>
        </div>
      </CardHeader>

      <CardContent
        className="space-y-4"
      >
        <Row
          label="قیمت ساعتی"
          value={
            formatMoney(
              table.hourly_rate,
            )
          }
        />

        <Row
          label="Relay"
          value={
            String(
              table.relay_state,
            )
          }
        />

        {game && (
          <div
            className="
              space-y-3
              border-t
              pt-4
            "
          >
            <Row
              label="مشتری"
              value={
                game.customer_name
              }
            />

            <Row
              label="بازیکن"
              value={
                String(
                  game.player_count,
                )
              }
            />

            <Row
              label="شروع"
              value={
                formatPersianDateTime(
                  game.started_at,
                )
              }
            />

            <Row
              label="زمان بازی"
              value={
                clock.text
              }
              ltr
            />

            <Row
              label="نرخ مؤثر"
              value={
                formatMoney(
                  game
                    .effective_hourly_rate,
                )
              }
            />

            <div
              className="
                rounded-xl
                bg-primary/10
                p-4
              "
            >
              <p
                className="
                  text-sm
                  text-muted-foreground
                "
              >
                هزینه تا همین
                ثانیه
              </p>

              <p
                className="
                  mt-1
                  text-2xl
                  font-bold
                "
              >
                {formatMoney(
                  liveAmount,
                )}
              </p>
            </div>

            <Button
              variant="destructive"
              className="w-full"
              disabled={
                endMutation
                  .isPending
              }
              onClick={() =>
                endMutation
                  .mutate()
              }
            >
              {endMutation
                .isPending
                ? "در حال پایان..."
                : "پایان بازی"}
            </Button>
          </div>
        )}

        {!game
          && table.is_active
          && (
            <StartGameDialog
              table={table}
            />
          )}

        {isManager && (
          <EditTableDialog
            table={table}
          />
        )}
      </CardContent>
    </Card>
  )
}


function RevenueCard({
  title,
  value,
  games,
}: {
  title: string
  value:
    | string
    | number
    | null
    | undefined
  games:
    | number
    | undefined
}) {
  return (
    <Card>
      <CardContent
        className="pt-6"
      >
        <p
          className="
            text-sm
            text-muted-foreground
          "
        >
          {title}
        </p>

        <p
          className="
            mt-2
            text-2xl
            font-bold
          "
        >
          {formatMoney(
            value,
          )}
        </p>

        <p
          className="
            mt-1
            text-xs
            text-muted-foreground
          "
        >
          {games ?? 0}
          {" "}
          بازی تکمیل‌شده
        </p>
      </CardContent>
    </Card>
  )
}


export function DashboardPage() {
  const navigate =
    useNavigate()

  const [
    completedGame,
    setCompletedGame,
  ] =
    useState<GameSession | null>(
      null,
    )


  const userQuery =
    useAuthUsersMeRetrieve()

  const user =
    userQuery.data

  const isManager =
    user?.role
    === "manager"


  const tablesQuery =
    useQuery({
      queryKey: [
        "tables",
      ],

      queryFn:
        getTables,

      refetchInterval:
        10_000,
    })


  const activeGamesQuery =
    useQuery({
      queryKey: [
        "active-games",
      ],

      queryFn:
        getActiveGames,

      refetchInterval:
        5_000,
    })


  const historyQuery =
    useQuery({
      queryKey: [
        "game-history",
      ],

      queryFn:
        getGameHistory,

      refetchInterval:
        10_000,
    })


  const pricingQuery =
    useQuery({
      queryKey: [
        "pricing",
      ],

      queryFn:
        getPricingSettings,

      enabled:
        isManager,
    })


  const dayRevenue =
    useQuery({
      queryKey: [
        "revenue",
        "day",
      ],

      queryFn: () =>
        getRevenueReport(
          "day",
        ),

      enabled:
        isManager,
    })


  const monthRevenue =
    useQuery({
      queryKey: [
        "revenue",
        "month",
      ],

      queryFn: () =>
        getRevenueReport(
          "month",
        ),

      enabled:
        isManager,
    })


  const yearRevenue =
    useQuery({
      queryKey: [
        "revenue",
        "year",
      ],

      queryFn: () =>
        getRevenueReport(
          "year",
        ),

      enabled:
        isManager,
    })


  const activeByTable =
    useMemo(
      () =>
        new Map(
          (
            activeGamesQuery
              .data
            ?? []
          ).map(
            (game) => [
              game.table,
              game,
            ],
          ),
        ),

      [
        activeGamesQuery
          .data,
      ],
    )


  const completedGames =
    useMemo(
      () =>
        (
          historyQuery.data
          ?? []
        )
          .filter(
            (game) =>
              game.status
              === "completed",
          )
          .slice(
            0,
            30,
          ),

      [
        historyQuery.data,
      ],
    )


  function logout() {
    clearTokens()

    navigate(
      "/login",
      {
        replace: true,
      },
    )
  }


  if (
    userQuery.isLoading
    || tablesQuery.isLoading
    || activeGamesQuery
      .isLoading
    || historyQuery.isLoading
  ) {
    return (
      <main
        className="
          flex
          min-h-screen
          items-center
          justify-center
        "
      >
        در حال بارگذاری...
      </main>
    )
  }


  return (
    <>
      <main
        className="
          min-h-screen
          bg-muted/30
          p-4
          md:p-6
        "
      >
        <div
          className="
            mx-auto
            max-w-7xl
            space-y-8
          "
        >
          <header
            className="
              flex
              flex-col
              gap-4
              lg:flex-row
              lg:items-center
              lg:justify-between
            "
          >
            <div>
              <h1
                className="
                  text-3xl
                  font-bold
                "
              >
                مدیریت باشگاه بیلیارد
              </h1>

              <p
                className="
                  mt-1
                  text-muted-foreground
                "
              >
                {formatPersianDate(
                  new Date()
                    .toISOString(),
                )}
                {" · "}
                {user?.email}
                {" · "}
                {isManager
                  ? "مدیر"
                  : "کارمند"}
              </p>
            </div>

            <div
              className="
                flex
                flex-wrap
                gap-2
              "
            >
              {isManager && (
                <>
                  <CreateTableDialog />

                  <PricingDialog
                    pricing={
                      pricingQuery
                        .data
                    }
                  />
                </>
              )}

              <Button
                variant="outline"
                onClick={logout}
              >
                خروج
              </Button>
            </div>
          </header>


          {isManager && (
            <section
              className="
                grid
                gap-4
                md:grid-cols-3
              "
            >
              <RevenueCard
                title="درآمد امروز"
                value={
                  dayRevenue
                    .data
                    ?.total_revenue
                }
                games={
                  dayRevenue
                    .data
                    ?.completed_games
                }
              />

              <RevenueCard
                title="درآمد ماه"
                value={
                  monthRevenue
                    .data
                    ?.total_revenue
                }
                games={
                  monthRevenue
                    .data
                    ?.completed_games
                }
              />

              <RevenueCard
                title="درآمد سال"
                value={
                  yearRevenue
                    .data
                    ?.total_revenue
                }
                games={
                  yearRevenue
                    .data
                    ?.completed_games
                }
              />
            </section>
          )}


          <section>
            <div
              className="
                mb-4
                flex
                items-center
                justify-between
              "
            >
              <h2
                className="
                  text-xl
                  font-bold
                "
              >
                میزهای باشگاه
              </h2>

              <span
                className="
                  text-sm
                  text-muted-foreground
                "
              >
                {
                  activeGamesQuery
                    .data
                    ?.length
                  ?? 0
                }
                {" "}
                بازی فعال
              </span>
            </div>

            <div
              className="
                grid
                gap-4
                md:grid-cols-2
                xl:grid-cols-3
              "
            >
              {(
                tablesQuery.data
                ?? []
              ).map(
                (table) => (
                  <TableCard
                    key={
                      table.id
                    }
                    table={
                      table
                    }
                    game={
                      activeByTable
                        .get(
                          table.id,
                        )
                    }
                    isManager={
                      isManager
                    }
                    onCompleted={
                      setCompletedGame
                    }
                  />
                ),
              )}
            </div>
          </section>


          <section
            className="space-y-4"
          >
            <div>
              <h2
                className="
                  text-xl
                  font-bold
                "
              >
                سوابق بازی‌ها
              </h2>

              <p
                className="
                  mt-1
                  text-sm
                  text-muted-foreground
                "
              >
                آخرین ۳۰ بازی
                ثبت‌شده
              </p>
            </div>

            <Card>
              <CardContent
                className="
                  overflow-x-auto
                  p-0
                "
              >
                <table
                  className="
                    w-full
                    min-w-[900px]
                    text-sm
                  "
                >
                  <thead>
                    <tr
                      className="
                        border-b
                        bg-muted/50
                      "
                    >
                      <th className="p-4 text-right">
                        مشتری
                      </th>

                      <th className="p-4 text-right">
                        میز
                      </th>

                      <th className="p-4 text-right">
                        شروع
                      </th>

                      <th className="p-4 text-right">
                        پایان
                      </th>

                      <th className="p-4 text-right">
                        مدت
                      </th>

                      <th className="p-4 text-right">
                        مبلغ
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {completedGames
                      .map(
                        (game) => (
                          <tr
                            key={
                              game.id
                            }
                            className="
                              border-b
                              last:border-0
                            "
                          >
                            <td className="p-4 font-medium">
                              {
                                game
                                  .customer_name
                              }
                            </td>

                            <td className="p-4">
                              {
                                game
                                  .table_name
                              }
                            </td>

                            <td className="p-4">
                              {formatPersianDateTime(
                                game
                                  .started_at,
                              )}
                            </td>

                            <td className="p-4">
                              {formatPersianDateTime(
                                game
                                  .ended_at,
                              )}
                            </td>

                            <td
                              dir="ltr"
                              className="p-4"
                            >
                              {formatDuration(
                                durationSeconds(
                                  game
                                    .started_at,

                                  game
                                    .ended_at,
                                ),
                              )}
                            </td>

                            <td className="p-4 font-bold">
                              {formatMoney(
                                game
                                  .final_amount,
                              )}
                            </td>
                          </tr>
                        ),
                      )}

                    {completedGames
                      .length
                      === 0
                      && (
                        <tr>
                          <td
                            colSpan={6}
                            className="
                              p-10
                              text-center
                              text-muted-foreground
                            "
                          >
                            هنوز بازی
                            تکمیل‌شده‌ای
                            وجود ندارد.
                          </td>
                        </tr>
                      )}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </section>
        </div>
      </main>


      {completedGame && (
        <GameInvoice
          game={
            completedGame
          }
          onClose={() =>
            setCompletedGame(
              null,
            )
          }
        />
      )}
    </>
  )
}
