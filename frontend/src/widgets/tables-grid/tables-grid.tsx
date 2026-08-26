import {
  type BilliardTable,
  type GameSession,
} from "@/shared/api/club"

import {
  formatMoney,
} from "@/shared/lib/format-money"

import {
  useElapsedTime,
} from "@/shared/hooks/use-elapsed-time"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card"

import {
  StartGameDialog,
} from "@/features/game/start-game-dialog"

import {
  EndGameButton,
} from "@/features/game/end-game-button"


interface TableCardProps {
  table: BilliardTable
  game?: GameSession
}


function TableCard({
  table,
  game,
}: TableCardProps) {
  const elapsed = useElapsedTime(
    game?.started_at
      ?? new Date().toISOString(),
  )

  const occupied =
    Boolean(game)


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
              occupied
                ? "text-sm font-medium text-red-500"
                : "text-sm font-medium text-emerald-500"
            }
          >
            {occupied
              ? "مشغول"
              : "آزاد"}
          </span>
        </div>
      </CardHeader>

      <CardContent
        className="space-y-4"
      >
        <div
          className="
            flex
            justify-between
            text-sm
          "
        >
          <span>
            نرخ ساعتی
          </span>

          <strong>
            {formatMoney(
              table.hourly_rate,
            )}
          </strong>
        </div>

        <div
          className="
            flex
            justify-between
            text-sm
          "
        >
          <span>
            Relay
          </span>

          <strong>
            {table.relay_state}
          </strong>
        </div>

        {!table.is_active && (
          <p
            className="
              rounded-md
              bg-muted
              p-2
              text-sm
            "
          >
            این میز غیرفعال است.
          </p>
        )}

        {game && (
          <>
            <div
              className="
                border-t
                pt-4
                space-y-2
              "
            >
              <div
                className="
                  flex
                  justify-between
                "
              >
                <span>
                  مشتری
                </span>

                <strong>
                  {game.customer_name}
                </strong>
              </div>

              <div
                className="
                  flex
                  justify-between
                "
              >
                <span>
                  بازیکن
                </span>

                <strong>
                  {game.player_count}
                </strong>
              </div>

              <div
                className="
                  flex
                  justify-between
                "
              >
                <span>
                  زمان
                </span>

                <strong
                  dir="ltr"
                  className="
                    font-mono
                    text-lg
                  "
                >
                  {elapsed}
                </strong>
              </div>

              <div
                className="
                  flex
                  justify-between
                "
              >
                <span>
                  نرخ مؤثر
                </span>

                <strong>
                  {formatMoney(
                    game.effective_hourly_rate,
                  )}
                </strong>
              </div>
            </div>

            <EndGameButton
              game={game}
            />
          </>
        )}

        {!game
          && table.is_active
          && (
            <StartGameDialog
              table={table}
            />
          )}
      </CardContent>
    </Card>
  )
}


interface TablesGridProps {
  tables: BilliardTable[]
  activeGames: GameSession[]
}


export function TablesGrid({
  tables,
  activeGames,
}: TablesGridProps) {
  const activeByTable =
    new Map(
      activeGames.map(
        (game) => [
          game.table,
          game,
        ],
      ),
    )


  if (tables.length === 0) {
    return (
      <Card>
        <CardContent
          className="
            py-10
            text-center
            text-muted-foreground
          "
        >
          هنوز میزی ثبت نشده است.
        </CardContent>
      </Card>
    )
  }


  return (
    <div
      className="
        grid
        gap-4
        md:grid-cols-2
        xl:grid-cols-3
      "
    >
      {tables.map(
        (table) => (
          <TableCard
            key={table.id}
            table={table}
            game={
              activeByTable.get(
                table.id,
              )
            }
          />
        ),
      )}
    </div>
  )
}
