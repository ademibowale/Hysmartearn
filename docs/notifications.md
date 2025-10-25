
# Notification Templates & Setup

Place the following in your `.env` (or configure as environment variables):
- EMAIL_USER: Gmail account (use App Password for Gmail)
- EMAIL_PASS: App password or SMTP password
- TELEGRAM_BOT_TOKEN: Telegram bot token
- TELEGRAM_CHAT_ID: Chat id where notifications should be sent
- ADMIN_EMAILS: comma separated admin emails

## Example Email Template for New Ticket
Subject: [HySmartEarn] New Support Ticket from {{email}} - {{subject}}
Body:
New ticket created:
From: {{email}}
Subject: {{subject}}
Message:
{{message}}

## Example Telegram Message
New ticket from {{email}}: {{subject}}
