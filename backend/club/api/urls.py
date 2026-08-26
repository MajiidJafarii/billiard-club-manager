from django.urls import path
from rest_framework.routers import DefaultRouter

from club.api.views import (
    BilliardTableViewSet,
    GameSessionViewSet,
    PricingSettingsAPIView,
    RevenueRangeReportAPIView,
    RevenueReportAPIView,
)


router = DefaultRouter()

router.register(
    "tables",
    BilliardTableViewSet,
    basename="table",
)

router.register(
    "games",
    GameSessionViewSet,
    basename="game",
)


urlpatterns = [
    path(
        "pricing/",
        PricingSettingsAPIView.as_view(),
        name="pricing-settings",
    ),

    path(
        "reports/revenue/",
        RevenueReportAPIView.as_view(),
        name="revenue-report",
    ),

    path(
        "reports/revenue-range/",
        RevenueRangeReportAPIView.as_view(),
        name="revenue-range-report",
    ),
]

urlpatterns += router.urls
