from django.core.management.base import BaseCommand

from api.models import Post, User

USERS = [
    {
        "name": "Leah Carter",
        "email": "leah.carter@example.com",
        "company_name": "Carter & Co",
        "address_city": "Austin",
        "address_street": "120 Maple Street",
    },
    {
        "name": "Daniel Okafor",
        "email": "daniel.okafor@example.com",
        "company_name": "Okafor Industries",
        "address_city": "Lagos",
        "address_street": "45 Marina Road",
    },
    {
        "name": "Mei Tanaka",
        "email": "mei.tanaka@example.com",
        "company_name": "Tanaka Studio",
        "address_city": "Osaka",
        "address_street": "8 Sakura Lane",
    },
    {
        "name": "Sofia Russo",
        "email": "sofia.russo@example.com",
        "company_name": "Russo Designs",
        "address_city": "Milan",
        "address_street": "33 Via Roma",
    },
    {
        "name": "Ethan Brooks",
        "email": "ethan.brooks@example.com",
        "company_name": "Brooks Analytics",
        "address_city": "Seattle",
        "address_street": "77 Pine Avenue",
    },
]

POST_TEMPLATES = [
    (
        "Getting started with our new workflow",
        "We just rolled out a new workflow for the team this week. So far, "
        "the feedback has been positive, and we've noticed fewer bottlenecks "
        "in the review stage. I'll keep tracking results over the next month "
        "and share a more detailed breakdown soon.",
    ),
    (
        "Thoughts on remote collaboration",
        "Working across time zones is always tricky, but a few small habits "
        "have made a big difference: shared written updates, async-first "
        "communication, and clear documentation. Curious how other teams "
        "handle this.",
    ),
    (
        "A small win worth celebrating",
        "Shipped a feature today that's been in the backlog for months. It "
        "is not flashy, but it removes a recurring source of friction for "
        "our users. Sometimes the unglamorous fixes matter the most.",
    ),
    (
        "Notes from this week's planning session",
        "We spent most of the planning session breaking down a large "
        "initiative into smaller, independently shippable pieces. It took "
        "longer than expected, but the resulting roadmap feels much more "
        "realistic than where we started.",
    ),
]


class Command(BaseCommand):
    help = "Seed the database with sample users and posts."

    def handle(self, *args, **options):
        if User.objects.exists():
            self.stdout.write(
                self.style.WARNING("Users already exist, skipping seed.")
            )
            return

        for user_data in USERS:
            user = User.objects.create(**user_data)
            for i, (title, body) in enumerate(POST_TEMPLATES, start=1):
                Post.objects.create(
                    user=user,
                    title=f"{title}",
                    body=body,
                )
            self.stdout.write(self.style.SUCCESS(f"Seeded user: {user.name}"))

        self.stdout.write(self.style.SUCCESS("Seeding complete."))
