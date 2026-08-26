import {
  gamesActiveList,
  gamesEndCreate,
  gamesList,
  gamesStartCreate,
  pricingPartialUpdate,
  pricingRetrieve,
  reportsRevenueRetrieve,
  tablesCreate,
  tablesList,
  tablesPartialUpdate,
} from "@/shared/api/generated/api"

import type {
  BilliardTable as GeneratedBilliardTable,
  GameSession as GeneratedGameSession,
  PatchedBilliardTable,
  PatchedPricingSettings,
  PricingSettings as GeneratedPricingSettings,
  ReportsRevenueRetrieveParams,
  RevenueReport as GeneratedRevenueReport,
  StartGame,
} from "@/shared/api/generated/model"


export type BilliardTable =
  GeneratedBilliardTable

export type GameSession =
  GeneratedGameSession

export type PricingSettings =
  GeneratedPricingSettings

export type RevenueReport =
  GeneratedRevenueReport


export interface CreateTablePayload {
  name: string
  hourly_rate: string
  is_active: boolean
}


export interface UpdateTablePayload {
  name?: string
  hourly_rate?: string
  is_active?: boolean
}


export interface UpdatePricingPayload {
  solo_discount_percent?: string
  group_surcharge_percent?: string
}


export interface StartGamePayload {
  table_id: number
  customer_name: string
  player_count: number
}


export async function getTables():
Promise<BilliardTable[]> {
  return tablesList()
}


export async function createTable(
  payload: CreateTablePayload,
): Promise<BilliardTable> {
  return tablesCreate(
    payload as GeneratedBilliardTable,
  )
}


export async function updateTable(
  tableId: number,
  payload: UpdateTablePayload,
): Promise<BilliardTable> {
  return tablesPartialUpdate(
    tableId,
    payload as PatchedBilliardTable,
  )
}


export async function getPricingSettings():
Promise<PricingSettings> {
  return pricingRetrieve()
}


export async function updatePricingSettings(
  payload: UpdatePricingPayload,
): Promise<PricingSettings> {
  return pricingPartialUpdate(
    payload as PatchedPricingSettings,
  )
}


export async function getActiveGames():
Promise<GameSession[]> {
  return gamesActiveList()
}


export async function getGameHistory():
Promise<GameSession[]> {
  return gamesList()
}


export async function startGame(
  payload: StartGamePayload,
): Promise<GameSession> {
  return gamesStartCreate(
    payload as StartGame,
  )
}


export async function endGame(
  gameId: number,
): Promise<GameSession> {
  return gamesEndCreate(
    gameId,
  )
}


export async function getRevenueReport(
  period: "day" | "month" | "year",
  date?: string,
): Promise<RevenueReport> {
  const params = {
    period,
    ...(date
      ? {
          date,
        }
      : {}),
  } as ReportsRevenueRetrieveParams

  return reportsRevenueRetrieve(
    params,
  )
}
