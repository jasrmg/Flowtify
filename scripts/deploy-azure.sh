#!/usr/bin/env bash
# creates or updates the flowtify container app on the azure dev environment
set -euo pipefail

required=(
  IMAGE
  FIREBASE_API_KEY
  FIREBASE_AUTH_DOMAIN
  FIREBASE_PROJECT_ID
  FIREBASE_STORAGE_BUCKET
  FIREBASE_MESSAGING_SENDER_ID
  FIREBASE_APP_ID
  CLOUDINARY_UPLOAD_PRESET
  CLOUDINARY_CLOUD_NAME
  OPENWEATHER_API_KEY
)

for name in "${required[@]}"; do
  if [ -z "${!name:-}" ]; then
    echo "$name is required" >&2
    exit 1
  fi
done

if ! [[ "$IMAGE" =~ ^ghcr\.io/.+@sha256:[0-9a-f]{64}$ ]]; then
  echo "IMAGE must be a ghcr.io digest" >&2
  exit 1
fi

resource_group=rg-flowtify-dev
app=app-flowtify-dev
environment=cae-flowtify-dev

secrets=(
  "firebase-api-key=${FIREBASE_API_KEY}"
  "firebase-auth-domain=${FIREBASE_AUTH_DOMAIN}"
  "firebase-project-id=${FIREBASE_PROJECT_ID}"
  "firebase-storage-bucket=${FIREBASE_STORAGE_BUCKET}"
  "firebase-messaging-sender-id=${FIREBASE_MESSAGING_SENDER_ID}"
  "firebase-app-id=${FIREBASE_APP_ID}"
  "cloudinary-upload-preset=${CLOUDINARY_UPLOAD_PRESET}"
  "cloudinary-cloud-name=${CLOUDINARY_CLOUD_NAME}"
  "openweather-api-key=${OPENWEATHER_API_KEY}"
)

env_vars=(
  "FIREBASE_API_KEY=secretref:firebase-api-key"
  "FIREBASE_AUTH_DOMAIN=secretref:firebase-auth-domain"
  "FIREBASE_PROJECT_ID=secretref:firebase-project-id"
  "FIREBASE_STORAGE_BUCKET=secretref:firebase-storage-bucket"
  "FIREBASE_MESSAGING_SENDER_ID=secretref:firebase-messaging-sender-id"
  "FIREBASE_APP_ID=secretref:firebase-app-id"
  "CLOUDINARY_UPLOAD_PRESET=secretref:cloudinary-upload-preset"
  "CLOUDINARY_CLOUD_NAME=secretref:cloudinary-cloud-name"
  "OPENWEATHER_API_KEY=secretref:openweather-api-key"
)

if az containerapp show --resource-group "$resource_group" --name "$app" >/dev/null 2>&1; then
  az containerapp secret set \
    --resource-group "$resource_group" \
    --name "$app" \
    --secrets "${secrets[@]}" \
    --output none
  az containerapp update \
    --resource-group "$resource_group" \
    --name "$app" \
    --image "$IMAGE" \
    --set-env-vars "${env_vars[@]}" \
    --output none
else
  az containerapp create \
    --resource-group "$resource_group" \
    --name "$app" \
    --environment "$environment" \
    --image "$IMAGE" \
    --target-port 3000 \
    --ingress external \
    --transport auto \
    --cpu 0.5 \
    --memory 1.0Gi \
    --min-replicas 1 \
    --max-replicas 1 \
    --secrets "${secrets[@]}" \
    --env-vars "${env_vars[@]}" \
    --tags owner=jasrmg environment=dev cost_center=portfolio managed_by=flowtify \
    --output none
fi

fqdn=$(az containerapp show \
  --resource-group "$resource_group" \
  --name "$app" \
  --query properties.configuration.ingress.fqdn \
  --output tsv)

echo "https://${fqdn}"
