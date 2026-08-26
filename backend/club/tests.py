from datetime import timedelta
from decimal import Decimal

from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from club.models import (
    BilliardTable,
    GameSession,
    PricingSettings,
)


class ClubAPITests(APITestCase):

    def setUp(self):
        self.manager = User.objects.create_user(
            email="manager@example.com",
            password="TestPass123!",
            role=User.Role.MANAGER,
        )

        self.employee = User.objects.create_user(
            email="employee@example.com",
            password="TestPass123!",
            role=User.Role.EMPLOYEE,
        )

        self.table = BilliardTable.objects.create(
            name="Table 1",
            hourly_rate=Decimal("100000"),
        )

        pricing = PricingSettings.load()

        pricing.solo_discount_percent = (
            Decimal("10")
        )

        pricing.group_surcharge_percent = (
            Decimal("20")
        )

        pricing.save()


    def test_employee_cannot_create_table(self):
        self.client.force_authenticate(
            self.employee
        )

        response = self.client.post(
            "/api/tables/",
            {
                "name": "Table 2",
                "hourly_rate": "200000",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN,
        )


    def test_manager_can_create_table(self):
        self.client.force_authenticate(
            self.manager
        )

        response = self.client.post(
            "/api/tables/",
            {
                "name": "Table 2",
                "hourly_rate": "200000",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )


    def test_start_and_end_solo_game(self):
        self.client.force_authenticate(
            self.employee
        )

        start_response = self.client.post(
            "/api/games/start/",
            {
                "table_id": self.table.id,
                "customer_name": "Majid",
                "player_count": 1,
            },
            format="json",
        )

        self.assertEqual(
            start_response.status_code,
            status.HTTP_201_CREATED,
        )

        game = GameSession.objects.get(
            id=start_response.data["id"]
        )

        self.assertEqual(
            self.table.relay_state,
            1,
        )

        self.assertEqual(
            game.hourly_rate_snapshot,
            Decimal("100000"),
        )

        self.table.hourly_rate = Decimal(
            "500000"
        )

        self.table.save()

        pricing = PricingSettings.load()

        pricing.solo_discount_percent = (
            Decimal("50")
        )

        pricing.save()

        game.started_at = (
            timezone.now()
            - timedelta(minutes=59)
        )

        game.save(
            update_fields=[
                "started_at"
            ]
        )

        end_response = self.client.post(
            f"/api/games/{game.id}/end/"
        )

        self.assertEqual(
            end_response.status_code,
            status.HTTP_200_OK,
        )

        game.refresh_from_db()

        self.assertEqual(
            game.duration_minutes,
            60,
        )

        self.assertEqual(
            game.final_amount,
            Decimal("90000"),
        )

        self.assertEqual(
            game.table.relay_state,
            0,
        )


    def test_duplicate_active_game_is_blocked(self):
        self.client.force_authenticate(
            self.employee
        )

        data = {
            "table_id": self.table.id,
            "customer_name": "Customer 1",
            "player_count": 2,
        }

        first = self.client.post(
            "/api/games/start/",
            data,
            format="json",
        )

        self.assertEqual(
            first.status_code,
            status.HTTP_201_CREATED,
        )

        second = self.client.post(
            "/api/games/start/",
            {
                "table_id": self.table.id,
                "customer_name": "Customer 2",
                "player_count": 2,
            },
            format="json",
        )

        self.assertEqual(
            second.status_code,
            status.HTTP_400_BAD_REQUEST,
        )


    def test_group_surcharge(self):
        self.client.force_authenticate(
            self.employee
        )

        response = self.client.post(
            "/api/games/start/",
            {
                "table_id": self.table.id,
                "customer_name": "Group",
                "player_count": 3,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        game = GameSession.objects.get(
            id=response.data["id"]
        )

        game.started_at = (
            timezone.now()
            - timedelta(minutes=59)
        )

        game.save(
            update_fields=[
                "started_at"
            ]
        )

        end_response = self.client.post(
            f"/api/games/{game.id}/end/"
        )

        self.assertEqual(
            end_response.status_code,
            status.HTTP_200_OK,
        )

        game.refresh_from_db()

        self.assertEqual(
            game.duration_minutes,
            60,
        )

        self.assertEqual(
            game.final_amount,
            Decimal("120000"),
        )


    def test_daily_revenue_report(self):
        self.client.force_authenticate(
            self.employee
        )

        response = self.client.post(
            "/api/games/start/",
            {
                "table_id": self.table.id,
                "customer_name": "Customer",
                "player_count": 2,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        game = GameSession.objects.get(
            id=response.data["id"]
        )

        game.started_at = (
            timezone.now()
            - timedelta(minutes=59)
        )

        game.save(
            update_fields=[
                "started_at"
            ]
        )

        end_response = self.client.post(
            f"/api/games/{game.id}/end/"
        )

        self.assertEqual(
            end_response.status_code,
            status.HTTP_200_OK,
        )

        self.client.force_authenticate(
            self.manager
        )

        report = self.client.get(
            "/api/reports/revenue/?period=day"
        )

        self.assertEqual(
            report.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            Decimal(
                report.data["total_revenue"]
            ),
            Decimal("100000"),
        )

        self.assertEqual(
            report.data["completed_games"],
            1,
        )
