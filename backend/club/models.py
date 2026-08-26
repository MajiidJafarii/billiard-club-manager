from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models


class BilliardTable(models.Model):
    name = models.CharField(
        max_length=100,
        unique=True,
    )

    hourly_rate = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        validators=[
            MinValueValidator(0),
        ],
    )

    is_active = models.BooleanField(
        default=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    @property
    def relay_state(self):
        return (
            1
            if self.game_sessions.filter(
                status=GameSession.Status.ACTIVE,
            ).exists()
            else 0
        )

    def __str__(self):
        return self.name


class PricingSettings(models.Model):
    solo_discount_percent = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0,
        validators=[
            MinValueValidator(0),
            MaxValueValidator(100),
        ],
    )

    group_surcharge_percent = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0,
        validators=[
            MinValueValidator(0),
            MaxValueValidator(100),
        ],
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(
            pk=1,
        )
        return obj

    def __str__(self):
        return "Pricing Settings"


class GameSession(models.Model):

    class Status(models.TextChoices):
        ACTIVE = "active", "Active"
        COMPLETED = "completed", "Completed"

    table = models.ForeignKey(
        BilliardTable,
        on_delete=models.PROTECT,
        related_name="game_sessions",
    )

    customer_name = models.CharField(
        max_length=150,
    )

    player_count = models.PositiveSmallIntegerField(
        validators=[
            MinValueValidator(1),
        ],
    )

    started_at = models.DateTimeField()

    ended_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.ACTIVE,
    )

    hourly_rate_snapshot = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        validators=[
            MinValueValidator(0),
        ],
    )

    solo_discount_snapshot = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0,
    )

    group_surcharge_snapshot = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0,
    )

    duration_seconds = models.PositiveIntegerField(
        null=True,
        blank=True,
    )

    duration_minutes = models.PositiveIntegerField(
        null=True,
        blank=True,
    )

    final_amount = models.DecimalField(
        max_digits=14,
        decimal_places=0,
        null=True,
        blank=True,
    )

    started_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="started_game_sessions",
    )

    ended_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="ended_game_sessions",
        null=True,
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        ordering = [
            "-started_at",
        ]

        constraints = [
            models.UniqueConstraint(
                fields=["table"],
                condition=models.Q(
                    status="active",
                ),
                name="unique_active_game_per_table",
            ),
        ]

    def __str__(self):
        return (
            f"{self.table.name} - "
            f"{self.customer_name}"
        )
