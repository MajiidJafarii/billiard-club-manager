import {
  useMemo,
  useState,
  type ReactNode,
} from "react"

import {
  useMutation,
  useQuery,
} from "@tanstack/react-query"

import {
  ArrowRight,
  CalendarDays,
  Coins,
  Gamepad2,
  TrendingUp,
} from "lucide-react"

import DateObject from "react-date-object"
import gregorian from "react-date-object/calendars/gregorian"
import persian from "react-date-object/calendars/persian"

import {
  useNavigate,
} from "react-router-dom"

import {
  gamesList,
  reportsRevenueRangeRetrieve,
  reportsRevenueRetrieve,
} from "@/shared/api/generated/api"

import type {
  ReportsRevenueRangeRetrieveParams,
  ReportsRevenueRetrieveParams,
} from "@/shared/api/generated/model"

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
  Input,
} from "@/shared/ui/input"

import {
  Label,
} from "@/shared/ui/label"


function normalizeDigits(
  value: string,
) {
  const persianDigits =
    "۰۱۲۳۴۵۶۷۸۹"

  const arabicDigits =
    "٠١٢٣٤٥٦٧٨٩"

  return value
    .replace(
      /[۰-۹]/g,
      (digit) =>
        String(
          persianDigits.indexOf(
            digit,
          ),
        ),
    )
    .replace(
      /[٠-٩]/g,
      (digit) =>
        String(
          arabicDigits.indexOf(
            digit,
          ),
        ),
    )
}


function persianToApiDate(
  value: string,
) {
  const normalized =
    normalizeDigits(
      value.trim(),
    )

  const match =
    normalized.match(
      /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/,
    )

  if (!match) {
    return null
  }

  const year =
    Number(match[1])

  const month =
    Number(match[2])

  const day =
    Number(match[3])

  const date =
    new DateObject({
      year,
      month,
      day,
      calendar: persian,
    })

  if (!date.isValid) {
    return null
  }

  date.convert(
    gregorian,
  )

  return date.format(
    "YYYY-MM-DD",
  )
}


function getTodayPersian() {
  return new DateObject({
    date: new Date(),
    calendar: persian,
  }).format(
    "YYYY/MM/DD",
  )
}


function getFirstDayOfPersianMonth() {
  const now =
    new DateObject({
      date: new Date(),
      calendar: persian,
    })

  return new DateObject({
    year:
      now.year,

    month:
      now.month.number,

    day:
      1,

    calendar:
      persian,
  }).format(
    "YYYY/MM/DD",
  )
}


function formatPersianDateTime(
  value:
    | string
    | null
    | undefined,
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
      hour12: false,
    },
  ).format(
    new Date(value),
  )
}


function SummaryCard({
  title,
  value,
  games,
  icon,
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
  icon: ReactNode
}) {
  return (
    <Card
      className="
        overflow-hidden
        rounded-3xl
        border
        shadow-sm
        transition-all
        hover:-translate-y-1
        hover:shadow-lg
      "
    >
      <CardContent
        className="p-5"
      >
        <div
          className="
            flex
            items-start
            justify-between
            gap-4
          "
        >
          <div>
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
                font-black
                sm:text-3xl
              "
            >
              {formatMoney(
                value ?? 0,
              )}
            </p>

            <p
              className="
                mt-2
                text-xs
                text-muted-foreground
              "
            >
              {games ?? 0}
              {" "}
              بازی تکمیل‌شده
            </p>
          </div>

          <div
            className="
              flex
              size-12
              shrink-0
              items-center
              justify-center
              rounded-2xl
              bg-primary/10
              text-primary
            "
          >
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}


export function ReportsPage() {
  const navigate =
    useNavigate()

  const [
    fromDate,
    setFromDate,
  ] = useState(
    getFirstDayOfPersianMonth,
  )

  const [
    toDate,
    setToDate,
  ] = useState(
    getTodayPersian,
  )

  const [
    error,
    setError,
  ] = useState("")


  const dayQuery =
    useQuery({
      queryKey: [
        "revenue",
        "day",
      ],

      queryFn: () =>
        reportsRevenueRetrieve(
          {
            period:
              "day",
          } as ReportsRevenueRetrieveParams,
        ),
    })


  const monthQuery =
    useQuery({
      queryKey: [
        "revenue",
        "month",
      ],

      queryFn: () =>
        reportsRevenueRetrieve(
          {
            period:
              "month",
          } as ReportsRevenueRetrieveParams,
        ),
    })


  const yearQuery =
    useQuery({
      queryKey: [
        "revenue",
        "year",
      ],

      queryFn: () =>
        reportsRevenueRetrieve(
          {
            period:
              "year",
          } as ReportsRevenueRetrieveParams,
        ),
    })


  const historyQuery =
    useQuery({
      queryKey: [
        "game-history",
      ],

      queryFn:
        gamesList,
    })


  const rangeMutation =
    useMutation({
      mutationFn:
        async () => {
          const from =
            persianToApiDate(
              fromDate,
            )

          const to =
            persianToApiDate(
              toDate,
            )

          if (
            !from
            || !to
          ) {
            throw new Error(
              "تاریخ را به شکل ۱۴۰۵/۰۶/۰۱ وارد کنید.",
            )
          }

          if (
            new Date(from)
            > new Date(to)
          ) {
            throw new Error(
              "تاریخ شروع نمی‌تواند بعد از تاریخ پایان باشد.",
            )
          }

          return (
            reportsRevenueRangeRetrieve(
              {
                from_date:
                  from,

                to_date:
                  to,
              } as ReportsRevenueRangeRetrieveParams,
            )
          )
        },

      onMutate: () => {
        setError("")
      },

      onError: (
        mutationError,
      ) => {
        setError(
          mutationError
            instanceof Error
            ? mutationError.message
            : "گزارش دریافت نشد.",
        )
      },
    })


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
            15,
          ),

      [
        historyQuery.data,
      ],
    )


  return (
    <main
      className="
        min-h-screen
        bg-muted/30
        p-3
        sm:p-5
        lg:p-8
      "
    >
      <div
        className="
          mx-auto
          max-w-7xl
          space-y-7
        "
      >
        <header
          className="
            relative
            overflow-hidden
            rounded-3xl
            border
            bg-background
            p-5
            shadow-sm
            sm:p-7
          "
        >
          <div
            className="
              absolute
              -left-16
              -top-20
              size-52
              rounded-full
              bg-primary/5
            "
          />

          <div
            className="
              relative
              flex
              flex-col
              gap-5
              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >
            <div>
              <div
                className="
                  mb-2
                  flex
                  items-center
                  gap-2
                  text-sm
                  font-medium
                  text-primary
                "
              >
                <TrendingUp
                  className="size-4"
                />

                مدیریت مالی
              </div>

              <h1
                className="
                  text-2xl
                  font-black
                  sm:text-3xl
                "
              >
                گزارش درآمد باشگاه
              </h1>

              <p
                className="
                  mt-2
                  text-sm
                  leading-7
                  text-muted-foreground
                "
              >
                درآمد و سوابق
                بازی‌های باشگاه
                در یک نگاه
              </p>
            </div>

            <Button
              variant="outline"
              onClick={() =>
                navigate("/")
              }
            >
              <ArrowRight
                className="size-4"
              />

              داشبورد
            </Button>
          </div>
        </header>


        <section
          className="
            grid
            gap-4
            md:grid-cols-3
          "
        >
          <SummaryCard
            title="درآمد امروز"
            value={
              dayQuery.data
                ?.total_revenue
            }
            games={
              dayQuery.data
                ?.completed_games
            }
            icon={
              <Coins
                className="size-5"
              />
            }
          />

          <SummaryCard
            title="درآمد ماه جاری"
            value={
              monthQuery.data
                ?.total_revenue
            }
            games={
              monthQuery.data
                ?.completed_games
            }
            icon={
              <CalendarDays
                className="size-5"
              />
            }
          />

          <SummaryCard
            title="درآمد سال جاری"
            value={
              yearQuery.data
                ?.total_revenue
            }
            games={
              yearQuery.data
                ?.completed_games
            }
            icon={
              <TrendingUp
                className="size-5"
              />
            }
          />
        </section>


        <Card
          className="
            rounded-3xl
            border-primary/20
            shadow-sm
          "
        >
          <CardHeader>
            <div
              className="
                flex
                size-11
                items-center
                justify-center
                rounded-2xl
                bg-primary/10
                text-primary
              "
            >
              <CalendarDays
                className="size-5"
              />
            </div>

            <CardTitle
              className="
                mt-3
                text-xl
              "
            >
              گزارش بازه دلخواه
            </CardTitle>

            <p
              className="
                text-sm
                leading-7
                text-muted-foreground
              "
            >
              بازه را به تاریخ
              شمسی وارد کنید.
            </p>
          </CardHeader>

          <CardContent
            className="space-y-5"
          >
            <div
              className="
                grid
                gap-4
                md:grid-cols-[1fr_1fr_auto]
                md:items-end
              "
            >
              <div
                className="space-y-2"
              >
                <Label
                  htmlFor="from-date"
                >
                  از تاریخ
                </Label>

                <Input
                  id="from-date"
                  dir="ltr"
                  inputMode="numeric"
                  value={fromDate}
                  onChange={
                    (event) =>
                      setFromDate(
                        event
                          .target
                          .value,
                      )
                  }
                  placeholder="۱۴۰۵/۰۶/۰۱"
                  className="
                    h-12
                    rounded-xl
                    text-center
                    text-base
                  "
                />
              </div>


              <div
                className="space-y-2"
              >
                <Label
                  htmlFor="to-date"
                >
                  تا تاریخ
                </Label>

                <Input
                  id="to-date"
                  dir="ltr"
                  inputMode="numeric"
                  value={toDate}
                  onChange={
                    (event) =>
                      setToDate(
                        event
                          .target
                          .value,
                      )
                  }
                  placeholder="۱۴۰۵/۰۶/۱۵"
                  className="
                    h-12
                    rounded-xl
                    text-center
                    text-base
                  "
                />
              </div>


              <Button
                className="
                  h-12
                  w-full
                  rounded-xl
                  px-6
                  md:w-auto
                "
                disabled={
                  rangeMutation
                    .isPending
                }
                onClick={() =>
                  rangeMutation
                    .mutate()
                }
              >
                {rangeMutation
                  .isPending
                  ? "در حال محاسبه..."
                  : "محاسبه درآمد"}
              </Button>
            </div>


            {error && (
              <div
                className="
                  rounded-xl
                  bg-destructive/10
                  p-4
                  text-sm
                  text-destructive
                "
              >
                {error}
              </div>
            )}


            {rangeMutation.data && (
              <div
                className="
                  grid
                  gap-5
                  rounded-2xl
                  border
                  bg-primary/5
                  p-5
                  sm:grid-cols-2
                  sm:items-center
                  lg:p-7
                "
              >
                <div>
                  <p
                    className="
                      text-sm
                      text-muted-foreground
                    "
                  >
                    درآمد از
                    {" "}
                    {fromDate}
                    {" "}
                    تا
                    {" "}
                    {toDate}
                  </p>

                  <p
                    className="
                      mt-2
                      text-3xl
                      font-black
                      text-primary
                      sm:text-4xl
                    "
                  >
                    {formatMoney(
                      rangeMutation
                        .data
                        .total_revenue,
                    )}
                  </p>
                </div>

                <div
                  className="
                    sm:text-left
                  "
                >
                  <div
                    className="
                      inline-flex
                      items-center
                      gap-3
                      rounded-xl
                      bg-background
                      px-5
                      py-4
                      shadow-sm
                    "
                  >
                    <Gamepad2
                      className="
                        size-6
                        text-primary
                      "
                    />

                    <div>
                      <p
                        className="
                          text-xs
                          text-muted-foreground
                        "
                      >
                        تعداد بازی
                      </p>

                      <p
                        className="
                          text-2xl
                          font-black
                        "
                      >
                        {
                          rangeMutation
                            .data
                            .completed_games
                        }
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>


        <section
          className="space-y-4"
        >
          <div>
            <h2
              className="
                text-xl
                font-black
              "
            >
              آخرین بازی‌ها
            </h2>

            <p
              className="
                mt-1
                text-sm
                text-muted-foreground
              "
            >
              آخرین ۱۵ بازی
              تکمیل‌شده
            </p>
          </div>


          <div
            className="
              grid
              gap-3
              md:hidden
            "
          >
            {completedGames.map(
              (game) => (
                <Card
                  key={game.id}
                  className="
                    rounded-2xl
                  "
                >
                  <CardContent
                    className="
                      space-y-3
                      p-4
                    "
                  >
                    <div
                      className="
                        flex
                        items-start
                        justify-between
                        gap-4
                      "
                    >
                      <div>
                        <p
                          className="
                            font-bold
                          "
                        >
                          {
                            game
                              .customer_name
                          }
                        </p>

                        <p
                          className="
                            mt-1
                            text-xs
                            text-muted-foreground
                          "
                        >
                          {
                            game
                              .table_name
                          }
                          {" · "}
                          {
                            game
                              .player_count
                          }
                          {" نفر"}
                        </p>
                      </div>

                      <strong
                        className="
                          text-primary
                        "
                      >
                        {formatMoney(
                          game
                            .final_amount,
                        )}
                      </strong>
                    </div>

                    <div
                      className="
                        border-t
                        pt-3
                        text-xs
                        text-muted-foreground
                      "
                    >
                      {formatPersianDateTime(
                        game.ended_at,
                      )}
                    </div>
                  </CardContent>
                </Card>
              ),
            )}
          </div>


          <Card
            className="
              hidden
              overflow-hidden
              rounded-2xl
              md:block
            "
          >
            <CardContent
              className="p-0"
            >
              <div
                className="
                  overflow-x-auto
                "
              >
                <table
                  className="
                    w-full
                    min-w-[800px]
                    text-sm
                  "
                >
                  <thead
                    className="
                      bg-muted/50
                    "
                  >
                    <tr>
                      <th className="p-4 text-right">
                        مشتری
                      </th>

                      <th className="p-4 text-right">
                        میز
                      </th>

                      <th className="p-4 text-right">
                        نفرات
                      </th>

                      <th className="p-4 text-right">
                        پایان بازی
                      </th>

                      <th className="p-4 text-right">
                        مبلغ نهایی
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {completedGames.map(
                      (game) => (
                        <tr
                          key={game.id}
                          className="
                            border-t
                            transition-colors
                            hover:bg-muted/30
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
                            {
                              game
                                .player_count
                            }
                          </td>

                          <td className="p-4">
                            {formatPersianDateTime(
                              game
                                .ended_at,
                            )}
                          </td>

                          <td
                            className="
                              p-4
                              font-bold
                              text-primary
                            "
                          >
                            {formatMoney(
                              game
                                .final_amount,
                            )}
                          </td>
                        </tr>
                      ),
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  )
}
