
#!/usr/bin/env bash
# Simple setup script that injects env vars into .env and starts services via docker-compose
set -e
ENV_FILE=.env
cat > $ENV_FILE <<EOF
POSTGRES_URL=${POSTGRES_URL:-}
EMAIL_USER=${EMAIL_USER:-}
EMAIL_PASS=${EMAIL_PASS:-}
TELEGRAM_BOT_TOKEN=${TELEGRAM_BOT_TOKEN:-}
TELEGRAM_CHAT_ID=${TELEGRAM_CHAT_ID:-}
ADMIN_EMAILS=${ADMIN_EMAILS:-crownmantungba@gmail.com,ademibowaleadegboye@gmail.com}
ONEINCH_API_KEY=${ONEINCH_API_KEY:-}
WC_PROJECT_ID=${WC_PROJECT_ID:-}
FIREBASE_SERVICE_ACCOUNT_JSON=${FIREBASE_SERVICE_ACCOUNT_JSON:-}
ADMIN_API_KEY=${ADMIN_API_KEY:-changeme}
CHAIN_ID=${CHAIN_ID:-11155111}
EOF

echo "Env file created at $ENV_FILE"
if [ -f docker-compose.yml ]; then
  docker-compose up --build -d
  echo "Services started via docker-compose"
else
  echo "docker-compose.yml not found; start backend and frontend manually per README"
fi
