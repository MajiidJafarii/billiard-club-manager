from decimal import Decimal, ROUND_HALF_UP
from math import ceil

from django.db import IntegrityError, transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from club.models import (
    BilliardTable,
    GameSession,
    PricingSettings,
)


def calculate_effective_hourly_rate(game):
    base_rate = game.hourly_rate_snapshot
    hundred = Decimal("100")

    if game.player_count == 1:
        multiplier = (
            hundred
            - game.solo_discount_snapshot
        ) / hundred

    elif game.player_count >= 3:
        multiplier = (
            hundred
            + game.group_surcharge_snapshot
        ) / hundred

    else:
        multiplier = Decimal("1")

    return (
        base_rate * multiplier
    ).quantize(
        Decimal("1"),
        rounding=ROUND_HALF_UP,
    )


def calculate_amount_by_seconds(
    *,
    hourly_rate,
    elapsed_seconds,
):
    return (
        hourly_rate
        * Decimal(elapsed_seconds)
        / Decimal("3600")
    ).quantize(
        Decimal("1"),
        rounding=ROUND_HALF_UP,
    )


@transaction.atomic
def start_game(
    *,
    table_id,
    customer_name,
    player_count,
    user,
):
    try:
        table = (
            BilliardTable.objects
            .select_for_update()
            .get(pk=table_id)
        )
    except BilliardTable.DoesNotExist:
        raise ValidationError(
            {
                "table_id":
                    "Table does not exist."
            }
        )

    if not table.is_active:
        raise ValidationError(
            {
                "table_id":
                    "This table is inactive."
            }
        )

    if GameSession.objects.filter(
        table=table,
        status=GameSession.Status.ACTIVE,
    ).exists():
        raise ValidationError(
            {
                "table_id":
                    "This table already has an active game."
            }
        )

    pricing = PricingSettings.load()

    try:
        game = GameSession.objects.create(
            table=table,
            customer_name=customer_name.strip(),
            player_count=player_count,
            started_at=timezone.now(),
            hourly_rate_snapshot=table.hourly_rate,
            solo_discount_snapshot=(
                pricing.solo_discount_percent
            ),
            group_surcharge_snapshot=(
                pricing.group_surcharge_percent
            ),
            started_by=user,
        )
    except IntegrityError:
        raise ValidationError(
            {
                "table_id":
                    "This table already has an active game."
            }
        )

    return game


@transaction.atomic
def end_game(
    *,
    game_id,
    user,
):
    try:
        game = (
            GameSession.objects
            .select_for_update()
            .get(pk=game_id)
        )
    except GameSession.DoesNotExist:
        raise ValidationError(
            {
                "game_id":
                    "Game does not exist."
            }
        )

    if game.status != GameSession.Status.ACTIVE:
        raise ValidationError(
            {
                "game_id":
                    "This game has already ended."
            }
        )

    ended_at = timezone.now()

    elapsed_seconds = max(
        1,
        ceil(
            (
                ended_at
                - game.started_at
            ).total_seconds()
        ),
    )

    effective_rate = (
        calculate_effective_hourly_rate(
            game
        )
    )

    final_amount = (
        calculate_amount_by_seconds(
            hourly_rate=effective_rate,
            elapsed_seconds=elapsed_seconds,
        )
    )

    game.ended_at = ended_at
    game.status = GameSession.Status.COMPLETED
    game.duration_seconds = elapsed_seconds
    game.duration_minutes = ceil(
        elapsed_seconds / 60
    )
    game.final_amount = final_amount
    game.ended_by = user

    game.save(
        update_fields=[
            "ended_at",
            "status",
            "duration_seconds",
            "duration_minutes",
            "final_amount",
            "ended_by",
            "updated_at",
        ]
    )

    return game
