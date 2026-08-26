from decimal import Decimal

from rest_framework import serializers

from club.models import (
    BilliardTable,
    GameSession,
    PricingSettings,
)
from club.services import (
    calculate_effective_hourly_rate,
)


class BilliardTableSerializer(
    serializers.ModelSerializer
):
    relay_state = serializers.IntegerField(
        read_only=True,
    )

    class Meta:
        model = BilliardTable

        fields = [
            "id",
            "name",
            "hourly_rate",
            "is_active",
            "relay_state",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "relay_state",
            "created_at",
            "updated_at",
        ]


class PricingSettingsSerializer(
    serializers.ModelSerializer
):
    class Meta:
        model = PricingSettings

        fields = [
            "id",
            "solo_discount_percent",
            "group_surcharge_percent",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "updated_at",
        ]


class GameSessionSerializer(
    serializers.ModelSerializer
):
    table_name = serializers.CharField(
        source="table.name",
        read_only=True,
    )

    started_by_email = serializers.CharField(
        source="started_by.email",
        read_only=True,
    )

    ended_by_email = serializers.CharField(
        source="ended_by.email",
        read_only=True,
    )

    effective_hourly_rate = (
        serializers.SerializerMethodField()
    )

    class Meta:
        model = GameSession

        fields = [
            "id",
            "table",
            "table_name",
            "customer_name",
            "player_count",
            "started_at",
            "ended_at",
            "status",
            "hourly_rate_snapshot",
            "solo_discount_snapshot",
            "group_surcharge_snapshot",
            "effective_hourly_rate",
            "duration_seconds",
            "duration_minutes",
            "final_amount",
            "started_by",
            "started_by_email",
            "ended_by",
            "ended_by_email",
            "created_at",
            "updated_at",
        ]

        read_only_fields = fields

    def get_effective_hourly_rate(
        self,
        obj,
    ) -> Decimal:
        return calculate_effective_hourly_rate(
            obj
        )


class StartGameSerializer(
    serializers.Serializer
):
    table_id = serializers.IntegerField(
        min_value=1,
    )

    customer_name = serializers.CharField(
        max_length=150,
    )

    player_count = serializers.IntegerField(
        min_value=1,
    )


class RelaySerializer(
    serializers.Serializer
):
    relay = serializers.IntegerField(
        min_value=0,
        max_value=1,
    )


class RevenueQuerySerializer(
    serializers.Serializer
):
    period = serializers.ChoiceField(
        choices=[
            "day",
            "month",
            "year",
        ],
        default="day",
    )

    date = serializers.DateField(
        required=False,
    )


class RevenueRangeQuerySerializer(
    serializers.Serializer
):
    from_date = serializers.DateField()
    to_date = serializers.DateField()

    def validate(self, attrs):
        if (
            attrs["to_date"]
            < attrs["from_date"]
        ):
            raise serializers.ValidationError(
                "to_date must be greater than or equal to from_date."
            )

        return attrs


class RevenueReportSerializer(
    serializers.Serializer
):
    period = serializers.CharField(
        required=False,
    )

    date = serializers.DateField(
        required=False,
    )

    from_date = serializers.DateField(
        required=False,
    )

    to_date = serializers.DateField(
        required=False,
    )

    start = serializers.DateTimeField()

    end = serializers.DateTimeField()

    completed_games = serializers.IntegerField()

    total_revenue = serializers.DecimalField(
        max_digits=14,
        decimal_places=0,
    )
