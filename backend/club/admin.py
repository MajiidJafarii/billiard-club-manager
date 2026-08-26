from django.contrib import admin

from club.models import (
    BilliardTable,
    GameSession,
    PricingSettings,
)


@admin.register(BilliardTable)
class BilliardTableAdmin(
    admin.ModelAdmin
):
    list_display = [
        "id",
        "name",
        "hourly_rate",
        "is_active",
    ]

    list_filter = [
        "is_active",
    ]

    search_fields = [
        "name",
    ]


@admin.register(GameSession)
class GameSessionAdmin(
    admin.ModelAdmin
):
    list_display = [
        "id",
        "table",
        "customer_name",
        "player_count",
        "status",
        "started_at",
        "ended_at",
        "final_amount",
    ]

    list_filter = [
        "status",
        "table",
    ]

    search_fields = [
        "customer_name",
    ]


@admin.register(PricingSettings)
class PricingSettingsAdmin(
    admin.ModelAdmin
):
    list_display = [
        "solo_discount_percent",
        "group_surcharge_percent",
        "updated_at",
    ]
