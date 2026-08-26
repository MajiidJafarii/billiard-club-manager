import type {
  GameSession,
} from "@/shared/api/club"

import {
  formatMoney,
} from "@/shared/lib/format-money"

import {
  Button,
} from "@/shared/ui/button"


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
      second: "2-digit",
      hour12: false,
    },
  ).format(
    new Date(value),
  )
}


function getDurationSeconds(
  startedAt: string,
  endedAt:
    | string
    | null
    | undefined,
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
        String(value)
          .padStart(
            2,
            "0",
          ),
    )
    .join(":")
}


function InvoiceRow({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div
      className="
        flex
        items-center
        justify-between
        gap-6
        border-b
        py-3
        last:border-b-0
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


interface GameInvoiceProps {
  game: GameSession
  onClose: () => void
}


export function GameInvoice({
  game,
  onClose,
}: GameInvoiceProps) {
  const durationSeconds =
    getDurationSeconds(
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
          w-full
          max-w-lg
          overflow-hidden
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
              text-emerald-600
            "
          >
            بازی با موفقیت پایان یافت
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
          className="p-6"
        >
          <div>
            <InvoiceRow
              label="مشتری"
              value={
                game.customer_name
              }
            />

            <InvoiceRow
              label="میز"
              value={
                game.table_name
              }
            />

            <InvoiceRow
              label="تعداد بازیکن"
              value={
                String(
                  game.player_count,
                )
              }
            />

            <InvoiceRow
              label="شروع بازی"
              value={
                formatPersianDateTime(
                  game.started_at,
                )
              }
            />

            <InvoiceRow
              label="پایان بازی"
              value={
                formatPersianDateTime(
                  game.ended_at,
                )
              }
            />

            <InvoiceRow
              label="مدت دقیق بازی"
              value={
                formatDuration(
                  durationSeconds,
                )
              }
            />

            <InvoiceRow
              label="نرخ پایه"
              value={
                formatMoney(
                  game.hourly_rate_snapshot,
                )
              }
            />

            <InvoiceRow
              label="تخفیف تک‌نفره"
              value={
                `${game.solo_discount_snapshot}٪`
              }
            />

            <InvoiceRow
              label="اضافه‌هزینه گروهی"
              value={
                `${game.group_surcharge_snapshot}٪`
              }
            />

            <InvoiceRow
              label="نرخ مؤثر ساعتی"
              value={
                formatMoney(
                  game.effective_hourly_rate,
                )
              }
            />
          </div>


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
              مبلغ نهایی قابل پرداخت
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
              محاسبه‌شده توسط سرور
              بر اساس زمان واقعی بازی
            </p>
          </div>


          <Button
            className="
              mt-6
              w-full
            "
            size="lg"
            onClick={onClose}
          >
            بستن صورتحساب
          </Button>
        </div>
      </div>
    </div>
  )
}
