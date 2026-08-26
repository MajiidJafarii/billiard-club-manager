from datetime import date, datetime, time, timedelta
from decimal import Decimal

from django.db.models import Count, Sum
from django.utils import timezone

from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.generics import RetrieveUpdateAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.viewsets import (
    ModelViewSet,
    ReadOnlyModelViewSet,
)

from club.api.permissions import IsManager
from club.api.serializers import (
    BilliardTableSerializer,
    GameSessionSerializer,
    PricingSettingsSerializer,
    RelaySerializer,
    RevenueQuerySerializer,
    RevenueRangeQuerySerializer,
    RevenueReportSerializer,
    StartGameSerializer,
)
from club.models import (
    BilliardTable,
    GameSession,
    PricingSettings,
)
from club.services import (
    end_game,
    start_game,
)


class BilliardTableViewSet(
    ModelViewSet
):
    queryset = (
        BilliardTable.objects
        .all()
        .order_by("id")
    )

    serializer_class = (
        BilliardTableSerializer
    )

    def get_permissions(self):
        if self.action in [
            "create",
            "update",
            "partial_update",
            "destroy",
        ]:
            return [
                IsManager()
            ]

        return [
            IsAuthenticated()
        ]

    def perform_destroy(
        self,
        instance,
    ):
        if instance.game_sessions.exists():
            raise ValidationError(
                {
                    "detail":
                        "Table with game history cannot be deleted. Deactivate it instead."
                }
            )

        instance.delete()

    @extend_schema(
        responses=RelaySerializer,
    )
    @action(
        detail=True,
        methods=["get"],
        url_path="relay",
    )
    def relay(
        self,
        request,
        pk=None,
    ):
        table = self.get_object()

        serializer = RelaySerializer(
            {
                "relay":
                    table.relay_state
            }
        )

        return Response(
            serializer.data
        )


class PricingSettingsAPIView(
    RetrieveUpdateAPIView
):
    serializer_class = (
        PricingSettingsSerializer
    )

    http_method_names = [
        "get",
        "put",
        "patch",
    ]

    def get_object(self):
        return PricingSettings.load()

    def get_permissions(self):
        if self.request.method in [
            "PUT",
            "PATCH",
        ]:
            return [
                IsManager()
            ]

        return [
            IsAuthenticated()
        ]


class GameSessionViewSet(
    ReadOnlyModelViewSet
):
    serializer_class = (
        GameSessionSerializer
    )

    permission_classes = [
        IsAuthenticated,
    ]

    queryset = (
        GameSession.objects
        .select_related(
            "table",
            "started_by",
            "ended_by",
        )
        .all()
    )

    @extend_schema(
        request=StartGameSerializer,
        responses=GameSessionSerializer,
    )
    @action(
        detail=False,
        methods=["post"],
        url_path="start",
    )
    def start(
        self,
        request,
    ):
        serializer = StartGameSerializer(
            data=request.data
        )

        serializer.is_valid(
            raise_exception=True
        )

        game = start_game(
            table_id=(
                serializer
                .validated_data[
                    "table_id"
                ]
            ),
            customer_name=(
                serializer
                .validated_data[
                    "customer_name"
                ]
            ),
            player_count=(
                serializer
                .validated_data[
                    "player_count"
                ]
            ),
            user=request.user,
        )

        return Response(
            GameSessionSerializer(
                game
            ).data,
            status=(
                status.HTTP_201_CREATED
            ),
        )

    @extend_schema(
        request=None,
        responses=GameSessionSerializer,
    )
    @action(
        detail=True,
        methods=["post"],
        url_path="end",
    )
    def end(
        self,
        request,
        pk=None,
    ):
        game = end_game(
            game_id=pk,
            user=request.user,
        )

        return Response(
            GameSessionSerializer(
                game
            ).data
        )

    @extend_schema(
        responses=GameSessionSerializer(
            many=True
        ),
    )
    @action(
        detail=False,
        methods=["get"],
        url_path="active",
    )
    def active(
        self,
        request,
    ):
        queryset = (
            self.get_queryset()
            .filter(
                status=(
                    GameSession
                    .Status
                    .ACTIVE
                )
            )
        )

        serializer = (
            GameSessionSerializer(
                queryset,
                many=True,
            )
        )

        return Response(
            serializer.data
        )


def get_period_bounds(
    period,
    reference_date,
):
    if period == "day":
        start_date = reference_date

        end_date = (
            start_date
            + timedelta(days=1)
        )

    elif period == "month":
        start_date = date(
            reference_date.year,
            reference_date.month,
            1,
        )

        if reference_date.month == 12:
            end_date = date(
                reference_date.year + 1,
                1,
                1,
            )

        else:
            end_date = date(
                reference_date.year,
                reference_date.month + 1,
                1,
            )

    else:
        start_date = date(
            reference_date.year,
            1,
            1,
        )

        end_date = date(
            reference_date.year + 1,
            1,
            1,
        )

    tz = timezone.get_current_timezone()

    start = timezone.make_aware(
        datetime.combine(
            start_date,
            time.min,
        ),
        tz,
    )

    end = timezone.make_aware(
        datetime.combine(
            end_date,
            time.min,
        ),
        tz,
    )

    return start, end


def calculate_revenue(
    start,
    end,
):
    result = (
        GameSession.objects
        .filter(
            status=(
                GameSession
                .Status
                .COMPLETED
            ),
            ended_at__gte=start,
            ended_at__lt=end,
            final_amount__isnull=False,
        )
        .aggregate(
            total_revenue=Sum(
                "final_amount"
            ),
            completed_games=Count(
                "id"
            ),
        )
    )

    return {
        "total_revenue":
            result[
                "total_revenue"
            ]
            or Decimal("0"),

        "completed_games":
            result[
                "completed_games"
            ],
    }


class RevenueReportAPIView(
    APIView
):
    permission_classes = [
        IsManager,
    ]

    @extend_schema(
        parameters=[
            RevenueQuerySerializer,
        ],
        responses=RevenueReportSerializer,
    )
    def get(
        self,
        request,
    ):
        query = RevenueQuerySerializer(
            data=request.query_params
        )

        query.is_valid(
            raise_exception=True
        )

        period = (
            query.validated_data[
                "period"
            ]
        )

        reference_date = (
            query.validated_data.get(
                "date",
                timezone.localdate(),
            )
        )

        start, end = get_period_bounds(
            period,
            reference_date,
        )

        revenue = calculate_revenue(
            start,
            end,
        )

        data = {
            "period":
                period,

            "date":
                reference_date,

            "start":
                start,

            "end":
                end,

            "completed_games":
                revenue[
                    "completed_games"
                ],

            "total_revenue":
                revenue[
                    "total_revenue"
                ],
        }

        return Response(
            RevenueReportSerializer(
                data
            ).data
        )


class RevenueRangeReportAPIView(
    APIView
):
    permission_classes = [
        IsManager,
    ]

    @extend_schema(
        parameters=[
            RevenueRangeQuerySerializer,
        ],
        responses=RevenueReportSerializer,
    )
    def get(
        self,
        request,
    ):
        query = (
            RevenueRangeQuerySerializer(
                data=request.query_params
            )
        )

        query.is_valid(
            raise_exception=True
        )

        from_date = (
            query.validated_data[
                "from_date"
            ]
        )

        to_date = (
            query.validated_data[
                "to_date"
            ]
        )

        tz = (
            timezone
            .get_current_timezone()
        )

        start = (
            timezone.make_aware(
                datetime.combine(
                    from_date,
                    time.min,
                ),
                tz,
            )
        )

        end = (
            timezone.make_aware(
                datetime.combine(
                    to_date
                    + timedelta(
                        days=1
                    ),
                    time.min,
                ),
                tz,
            )
        )

        revenue = calculate_revenue(
            start,
            end,
        )

        data = {
            "from_date":
                from_date,

            "to_date":
                to_date,

            "start":
                start,

            "end":
                end,

            "completed_games":
                revenue[
                    "completed_games"
                ],

            "total_revenue":
                revenue[
                    "total_revenue"
                ],
        }

        return Response(
            RevenueReportSerializer(
                data
            ).data
        )
