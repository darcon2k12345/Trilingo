#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ANDROID_HOME="${ANDROID_HOME:-/opt/android-sdk}"
BUILD_TOOLS="${ANDROID_HOME}/build-tools/35.0.0"
PLATFORM_JAR="${ANDROID_HOME}/platforms/android-35/android.jar"

ANDROID_MAIN="${ROOT_DIR}/android/app/src/main"
ASSETS_WEB="${ANDROID_MAIN}/assets/web"
BUILD_DIR="${ROOT_DIR}/android/build"
DIST_DIR="${ROOT_DIR}/android/dist"
KEYSTORE="${ROOT_DIR}/android/trilingo-debug.keystore"

echo "==> [1/6] Bundling offline mobile web app..."
rm -rf "${ASSETS_WEB}" "${BUILD_DIR}"
mkdir -p "${ASSETS_WEB}" "${BUILD_DIR}/res_compiled" "${BUILD_DIR}/gen" "${BUILD_DIR}/obj" "${BUILD_DIR}/dex" "${DIST_DIR}"

cp -r "${ROOT_DIR}/public/"* "${ASSETS_WEB}/"
cp "${ROOT_DIR}/mobile/index.html" "${ASSETS_WEB}/index.html"

bun build "${ROOT_DIR}/mobile/src/main.tsx" \
  --outfile="${ASSETS_WEB}/app.js" \
  --minify \
  --target=browser \
  --define:process.env.NODE_ENV='"production"'

(cd "${ROOT_DIR}" && npx tailwindcss -c mobile/tailwind.config.js -i mobile/src/styles.css -o "${ASSETS_WEB}/styles.css" --minify)

echo "==> [2/6] Generating Android launcher icons..."
python3 "${ROOT_DIR}/scripts/gen-android-icons.py"

echo "==> [3/6] Compiling Android resources with aapt2..."
"${BUILD_TOOLS}/aapt2" compile \
  --dir "${ANDROID_MAIN}/res" \
  -o "${BUILD_DIR}/res_compiled/resources.zip"

"${BUILD_TOOLS}/aapt2" link \
  -I "${PLATFORM_JAR}" \
  --manifest "${ANDROID_MAIN}/AndroidManifest.xml" \
  -A "${ANDROID_MAIN}/assets" \
  --java "${BUILD_DIR}/gen" \
  -o "${BUILD_DIR}/app-unaligned.apk" \
  "${BUILD_DIR}/res_compiled/resources.zip"

echo "==> [4/6] Compiling Java sources and converting to DEX..."
javac --release 11 \
  -classpath "${PLATFORM_JAR}" \
  -d "${BUILD_DIR}/obj" \
  "${ANDROID_MAIN}/java/com/trilingo/app/MainActivity.java" \
  "${BUILD_DIR}/gen/com/trilingo/app/R.java"

CLASS_FILES=$(find "${BUILD_DIR}/obj" -name "*.class")
"${BUILD_TOOLS}/d8" \
  --min-api 24 \
  --lib "${PLATFORM_JAR}" \
  --output "${BUILD_DIR}/dex" \
  ${CLASS_FILES}

echo "==> [5/6] Packaging and aligning APK..."
cp "${BUILD_DIR}/app-unaligned.apk" "${BUILD_DIR}/app-with-dex.apk"
(cd "${BUILD_DIR}/dex" && zip -q -u "${BUILD_DIR}/app-with-dex.apk" classes.dex)

"${BUILD_TOOLS}/zipalign" -f -p 4 \
  "${BUILD_DIR}/app-with-dex.apk" \
  "${BUILD_DIR}/app-aligned.apk"

echo "==> [6/6] Signing and verifying Trilingo.apk..."
if [[ ! -f "${KEYSTORE}" ]]; then
  keytool -genkeypair -v \
    -keystore "${KEYSTORE}" \
    -storepass trilingo123 \
    -keypass trilingo123 \
    -alias trilingo \
    -keyalg RSA \
    -keysize 2048 \
    -validity 10000 \
    -dname "CN=Trilingo, OU=Mobile, O=Trilingo, L=London, ST=UK, C=GB" >/dev/null 2>&1
fi

"${BUILD_TOOLS}/apksigner" sign \
  --ks "${KEYSTORE}" \
  --ks-pass pass:trilingo123 \
  --key-pass pass:trilingo123 \
  --ks-key-alias trilingo \
  --out "${DIST_DIR}/Trilingo.apk" \
  "${BUILD_DIR}/app-aligned.apk"

"${BUILD_TOOLS}/apksigner" verify --verbose "${DIST_DIR}/Trilingo.apk"

ls -lh "${DIST_DIR}/Trilingo.apk"
echo "Done! Signed APK ready at: ${DIST_DIR}/Trilingo.apk"
