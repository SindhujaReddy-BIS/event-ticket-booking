
import os

from django.core.management.base import BaseCommand, CommandError
from django.contrib.auth import get_user_model


class Command(BaseCommand):
    help = "Create or update the production admin account"

    def handle(self, *args, **options):
        User = get_user_model()

        email = os.environ.get("PRODUCTION_ADMIN_EMAIL")
        password = os.environ.get("PRODUCTION_ADMIN_PASSWORD")

        if not email or not password:
            raise CommandError(
                "Set PRODUCTION_ADMIN_EMAIL and PRODUCTION_ADMIN_PASSWORD."
            )

        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                "role": "ADMIN",
                "is_staff": True,
                "is_superuser": True,
                "is_active": True,
            },
        )

        if not created:
            user.role = "ADMIN"
            user.is_staff = True
            user.is_superuser = True
            user.is_active = True

        user.set_password(password)
        user.save()

        if created:
            self.stdout.write(
                self.style.SUCCESS("Production admin created successfully.")
            )
        else:
            self.stdout.write(
                self.style.SUCCESS("Production admin updated successfully.")
            )
