#!/usr/bin/env bash
# Mandatory live smoke after every pregnancy-guide deploy.
# Exit 0 only when checkout path is proven working.
set -euo pipefail

FE="${FE_URL:-https://pregnancy.trustexpertz.com}"
API="${API_URL:-https://api-pregnancy.trustexpertz.com/api/v1}"
FAIL=0

pass() { printf 'PASS  %s\n' "$*"; }
fail() { printf 'FAIL  %s\n' "$*"; FAIL=1; }

code() {
  local url="$1"
  curl -sk -o /dev/null -w '%{http_code}' --max-time 20 "$url"
}

echo "=== pregnancy live verify ==="
echo "FE=$FE"
echo "API=$API"

HC=$(code "$FE/")
[[ "$HC" == "200" ]] && pass "FE home ($HC)" || fail "FE home ($HC)"

HC=$(code "$FE/checkout")
[[ "$HC" == "200" ]] && pass "FE checkout ($HC)" || fail "FE checkout ($HC)"

HC=$(code "$API/health")
[[ "$HC" == "200" ]] && pass "API health ($HC)" || fail "API health ($HC)"

# Baked client API base must be production, never localhost
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
curl -sk --max-time 20 "$FE/checkout" -o "$TMP/checkout.html"
grep -oE '/_next/static/chunks/[^"]+\.js' "$TMP/checkout.html" | head -50 > "$TMP/chunks.txt" || true
: > "$TMP/urls.txt"
while read -r chunk; do
  [[ -z "$chunk" ]] && continue
  curl -sk --max-time 20 "$FE$chunk" >> "$TMP/bundle.js" || true
done < "$TMP/chunks.txt"

if grep -q 'localhost:3091' "$TMP/bundle.js" 2>/dev/null; then
  fail "checkout JS still contains localhost:3091"
else
  pass "checkout JS has no localhost:3091"
fi

if grep -q 'api-pregnancy.trustexpertz.com' "$TMP/bundle.js" 2>/dev/null; then
  pass "checkout JS points at api-pregnancy.trustexpertz.com"
else
  fail "checkout JS missing api-pregnancy.trustexpertz.com"
fi

# Create a real Razorpay order (pending) to prove FE→API→Razorpay path
RESP=$(curl -sk --max-time 30 -X POST "$API/checkout" \
  -H 'Content-Type: application/json' \
  -H "Origin: ${FE}" \
  -d '{"customer_name":"Deploy Verify","email":"deploy-verify@trustexpertz.com","product_slug":"pregnancy-nutrition-guide"}')

echo "$RESP" | grep -q '"razorpay_order_id"' && pass "POST /checkout returns razorpay_order_id" \
  || fail "POST /checkout missing razorpay_order_id: $RESP"

echo "$RESP" | grep -q 'rzp_live_' && pass "checkout uses live Razorpay key" \
  || fail "checkout is not using live Razorpay key"

echo "$RESP" | grep -q '"amount_paise":19900' && pass "single PDF charges ₹199 (19900 paise)" \
  || fail "single PDF amount wrong (expected 19900): $RESP"

echo "$RESP" | grep -qi 'localhost' && fail "checkout response mentions localhost" || true

BUNDLE=$(curl -sk --max-time 30 -X POST "$API/checkout" \
  -H 'Content-Type: application/json' \
  -H "Origin: ${FE}" \
  -d '{"customer_name":"Deploy Verify Bundle","phone":"9876543210","product_slug":"complete-pregnancy-bundle"}')

echo "$BUNDLE" | grep -q '"razorpay_order_id"' && pass "bundle checkout returns razorpay_order_id" \
  || fail "bundle checkout missing razorpay_order_id: $BUNDLE"

echo "$BUNDLE" | grep -q '"amount_paise":49900' && pass "bundle charges ₹499 (49900 paise)" \
  || fail "bundle amount wrong (expected 49900): $BUNDLE"

COUPON=$(curl -sk --max-time 30 -X POST "$API/checkout/coupon" \
  -H 'Content-Type: application/json' \
  -H "Origin: ${FE}" \
  -d '{"code":"SAVE50","product_slug":"pregnancy-nutrition-guide"}')

echo "$COUPON" | grep -q '"discount_paise":5000' && pass "SAVE50 coupon gives ₹50 off" \
  || fail "SAVE50 coupon failed: $COUPON"

DISC=$(curl -sk --max-time 30 -X POST "$API/checkout" \
  -H 'Content-Type: application/json' \
  -H "Origin: ${FE}" \
  -d '{"customer_name":"Deploy Verify Coupon","email":"deploy-verify-coupon@trustexpertz.com","product_slug":"pregnancy-nutrition-guide","coupon_code":"SAVE50"}')

echo "$DISC" | grep -q '"amount_paise":14900' && pass "single + SAVE50 charges ₹149 (14900 paise)" \
  || fail "discounted checkout amount wrong (expected 14900): $DISC"

# CORS preflight
CORS=$(curl -sk --max-time 20 -D - -o /dev/null -X OPTIONS "$API/checkout" \
  -H "Origin: ${FE}" \
  -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: content-type')
echo "$CORS" | grep -qi "access-control-allow-origin: ${FE}" \
  && pass "CORS allows $FE" \
  || fail "CORS missing allow-origin for $FE"

if [[ "$FAIL" -ne 0 ]]; then
  echo "=== VERIFY FAILED — DO NOT announce deploy success ==="
  exit 1
fi

echo "=== ALL CHECKS PASSED ==="
exit 0
