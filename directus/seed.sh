#!/bin/sh

# Wait for Directus to be ready
echo "Waiting for Directus to be ready..."
until curl -f http://directus:8055/server/health > /dev/null 2>&1; do
  sleep 2
done

echo "Directus is ready!"

# Login as admin
TOKEN=$(curl -s -X POST http://directus:8055/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@kobizo.de","password":"kobizo2025"}' | \
  grep -o '"access_token":"[^"]*' | \
  sed 's/"access_token":"//')

if [ -z "$TOKEN" ]; then
  echo "Failed to login. Please create collections manually via UI."
  exit 0
fi

echo "Logged in successfully"

# Create products collection
echo "Creating products collection..."
curl -s -X POST http://directus:8055/collections \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "collection": "products",
    "meta": {
      "collection": "products",
      "icon": "shopping_cart",
      "note": "Product catalog"
    },
    "schema": {
      "name": "products"
    }
  }'

# Create product fields
curl -s -X POST http://directus:8055/fields/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"field":"name","type":"string","meta":{"required":true},"schema":{"is_nullable":false}}'

curl -s -X POST http://directus:8055/fields/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"field":"slug","type":"string","meta":{"required":true,"options":{"slug":true}},"schema":{"is_unique":true,"is_nullable":false}}'

curl -s -X POST http://directus:8055/fields/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"field":"price","type":"decimal","meta":{"required":true},"schema":{"numeric_precision":10,"numeric_scale":2,"is_nullable":false}}'

curl -s -X POST http://directus:8055/fields/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"field":"description","type":"text","schema":{"is_nullable":true}}'

curl -s -X POST http://directus:8055/fields/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"field":"stock_quantity","type":"integer","meta":{"required":true},"schema":{"default_value":0,"is_nullable":false}}'

curl -s -X POST http://directus:8055/fields/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"field":"status","type":"string","meta":{"required":true,"interface":"select-dropdown","options":{"choices":[{"text":"Published","value":"published"},{"text":"Draft","value":"draft"}]}},"schema":{"default_value":"draft","is_nullable":false}}'

# Create blog_posts collection
echo "Creating blog_posts collection..."
curl -s -X POST http://directus:8055/collections \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "collection": "blog_posts",
    "meta": {
      "collection": "blog_posts",
      "icon": "article",
      "note": "Blog articles"
    },
    "schema": {
      "name": "blog_posts"
    }
  }'

# Create blog fields
curl -s -X POST http://directus:8055/fields/blog_posts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"field":"title","type":"string","meta":{"required":true},"schema":{"is_nullable":false}}'

curl -s -X POST http://directus:8055/fields/blog_posts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"field":"slug","type":"string","meta":{"required":true,"options":{"slug":true}},"schema":{"is_unique":true,"is_nullable":false}}'

curl -s -X POST http://directus:8055/fields/blog_posts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"field":"content","type":"text","meta":{"interface":"input-rich-text-html"},"schema":{"is_nullable":true}}'

curl -s -X POST http://directus:8055/fields/blog_posts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"field":"author","type":"string","schema":{"is_nullable":true}}'

curl -s -X POST http://directus:8055/fields/blog_posts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"field":"published_date","type":"timestamp","schema":{"is_nullable":true}}'

curl -s -X POST http://directus:8055/fields/blog_posts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"field":"status","type":"string","meta":{"required":true,"interface":"select-dropdown","options":{"choices":[{"text":"Published","value":"published"},{"text":"Draft","value":"draft"}]}},"schema":{"default_value":"draft","is_nullable":false}}'

# Insert sample products
echo "Inserting sample products..."
curl -s -X POST http://directus:8055/items/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Laptop Stand","slug":"laptop-stand","price":29.99,"description":"Ergonomic aluminum laptop stand","stock_quantity":50,"status":"published"}'

curl -s -X POST http://directus:8055/items/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Wireless Mouse","slug":"wireless-mouse","price":19.99,"description":"Bluetooth wireless mouse","stock_quantity":100,"status":"published"}'

curl -s -X POST http://directus:8055/items/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Mechanical Keyboard","slug":"mechanical-keyboard","price":79.99,"description":"RGB mechanical gaming keyboard","stock_quantity":30,"status":"published"}'

curl -s -X POST http://directus:8055/items/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"USB-C Hub","slug":"usb-c-hub","price":39.99,"description":"7-in-1 USB-C multiport adapter","stock_quantity":75,"status":"published"}'

curl -s -X POST http://directus:8055/items/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Webcam HD","slug":"webcam-hd","price":49.99,"description":"1080p HD webcam with microphone","stock_quantity":40,"status":"published"}'

# Insert sample blog posts
echo "Inserting sample blog posts..."
curl -s -X POST http://directus:8055/items/blog_posts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Getting Started with Next.js","slug":"getting-started-nextjs","content":"<p>Next.js is a powerful React framework...</p>","author":"John Doe","published_date":"2025-01-15T10:00:00","status":"published"}'

curl -s -X POST http://directus:8055/items/blog_posts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Building APIs with Express","slug":"building-apis-express","content":"<p>Express.js is a minimal Node.js framework...</p>","author":"Jane Smith","published_date":"2025-01-20T14:30:00","status":"published"}'

curl -s -X POST http://directus:8055/items/blog_posts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Directus CMS Guide","slug":"directus-cms-guide","content":"<p>Directus is an open-source headless CMS...</p>","author":"Bob Johnson","published_date":"2025-01-25T09:15:00","status":"published"}'

echo "Sample data inserted successfully!"

# Set public permissions
echo "Setting public permissions..."

# Get the public policy ID (name is "$t:public_label" in Directus v11)
PUBLIC_POLICY_ID=$(curl -s -X GET http://directus:8055/policies \
  -H "Authorization: Bearer $TOKEN" | \
  grep -o '"id":"[^"]*","name":"\$t:public_label"' | \
  grep -o '"id":"[^"]*"' | \
  sed 's/"id":"//;s/"//')

if [ -z "$PUBLIC_POLICY_ID" ]; then
  echo "Warning: Could not find Public policy. Please set permissions manually via UI."
else
  echo "Found Public policy ID: $PUBLIC_POLICY_ID"

  # Create public read permission for products
  curl -s -X POST http://directus:8055/permissions \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
      \"policy\": \"$PUBLIC_POLICY_ID\",
      \"collection\": \"products\",
      \"action\": \"read\",
      \"permissions\": {},
      \"fields\": [\"*\"]
    }"

  # Create public read permission for blog_posts
  curl -s -X POST http://directus:8055/permissions \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
      \"policy\": \"$PUBLIC_POLICY_ID\",
      \"collection\": \"blog_posts\",
      \"action\": \"read\",
      \"permissions\": {},
      \"fields\": [\"*\"]
    }"

  echo "Public permissions set successfully!"
fi

echo "Seeding complete!"
