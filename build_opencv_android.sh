#!/usr/bin/env bash
set -euo pipefail

OPENCV_VERSION="${OPENCV_VERSION:-4.12.0}"
BUILD_LIST="${BUILD_LIST:-core,imgproc,imgcodecs,java}"
ABIS=("arm64-v8a" "x86_64")
ANDROID_API="${ANDROID_API:-24}"
ANDROID_APP_MODULE="${ANDROID_APP_MODULE:-android/app}"

WITH_TIFF="${WITH_TIFF:-OFF}"
WITH_WEBP="${WITH_WEBP:-OFF}"
WITH_OPENEXR="${WITH_OPENEXR:-OFF}"
WITH_JASPER="${WITH_JASPER:-OFF}"
WITH_OPENJPEG="${WITH_OPENJPEG:-OFF}"
WITH_PNG="${WITH_PNG:-OFF}"

: "${ANDROID_HOME:?ERROR: ANDROID_HOME not set}"
if [[ -z "${ANDROID_NDK:-}" ]]; then
  ANDROID_NDK="$(ls -d "$ANDROID_HOME"/ndk/* 2>/dev/null | sort -V | tail -n1 || true)"
  [[ -n "$ANDROID_NDK" ]] || { echo "ERROR: ANDROID_NDK not found under \$ANDROID_HOME/ndk"; exit 1; }
  export ANDROID_NDK
fi
command -v cmake >/dev/null 2>&1 || { echo "ERROR: cmake missing"; exit 1; }
command -v ant   >/dev/null 2>&1 || { echo "ERROR: 'ant' missing (brew install ant)"; exit 1; }
if [[ -z "${JAVA_HOME:-}" ]] && command -v /usr/libexec/java_home >/dev/null 2>&1; then
  JAVA_HOME="$((/usr/libexec/java_home -v 17) 2>/dev/null || true)"; export JAVA_HOME
fi
[[ -n "${JAVA_HOME:-}" ]] || { echo "ERROR: JAVA_HOME not set (install JDK 17)"; exit 1; }
ANT_EXEC="$(command -v ant)"

SCRIPT_DIR="$(cd -- "$(dirname "${BASH_SOURCE[0]}")" >/dev/null 2>&1 && pwd)"
ROOT_DIR="${SCRIPT_DIR}"
SRC_DIR="${ROOT_DIR}/third_party/opencv-src"
BASE_BUILD_DIR="${ROOT_DIR}/third_party/opencv-build-android"

echo "== Env =="; echo "ANDROID_NDK=$ANDROID_NDK"; echo "JAVA_HOME=$JAVA_HOME"; echo "OPENCV_VERSION=$OPENCV_VERSION"; echo "BUILD_LIST=$BUILD_LIST"; echo

mkdir -p "$(dirname "$SRC_DIR")"
if [[ ! -d "$SRC_DIR/.git" ]]; then
  echo "==> Cloning OpenCV ${OPENCV_VERSION}…"
  git clone --depth 1 --branch "$OPENCV_VERSION" https://github.com/opencv/opencv.git "$SRC_DIR"
else
  echo "==> Using existing OpenCV source: $SRC_DIR"
fi

SDK_CMAKELIST="$SRC_DIR/modules/java/android_sdk/CMakeLists.txt"
if [[ -f "$SDK_CMAKELIST" ]] && ! grep -q "OPENCV_SKIP_ANDROID_SDK" "$SDK_CMAKELIST"; then
  echo "==> Patching android_sdk CMakeLists.txt"
  TMP="$(mktemp)"
  cat > "$TMP" <<'EOF'
if(DEFINED OPENCV_SKIP_ANDROID_SDK AND OPENCV_SKIP_ANDROID_SDK)
  message(STATUS "android_sdk module skipped via OPENCV_SKIP_ANDROID_SDK=ON")
  return()
endif()
if(NOT DEFINED OPENCV_ANDROID_SDK_OUTPUT OR OPENCV_ANDROID_SDK_OUTPUT STREQUAL "")
  set(OPENCV_ANDROID_SDK_OUTPUT "${CMAKE_BINARY_DIR}/android_sdk")
endif()
EOF
  { cat "$TMP"; cat "$SDK_CMAKELIST"; } > "${SDK_CMAKELIST}.patched"
  mv "${SDK_CMAKELIST}.patched" "$SDK_CMAKELIST"
fi

BUILD_TYPE="MinSizeRel"
CFLAGS="-Os -ffunction-sections -fdata-sections -fvisibility=hidden"
LDFLAGS="-Wl,--gc-sections -Wl,--icf=all -fuse-ld=lld"

pick_best_so() {
  local build_dir="$1" abi="$2" pattern="$3"
  # 1) בעדיפות — קבצים שהנתיב שלהם מכיל את שם ה־ABI
  local hit
  hit="$(find "$build_dir" -type f -name "$pattern" 2>/dev/null | grep -E "/$abi(/|$)" || true)"
  if [[ -n "$hit" ]]; then echo "$hit" | head -n1; return 0; fi
  # 2) אחרת — ראשון שנמצא
  hit="$(find "$build_dir" -type f -name "$pattern" 2>/dev/null | head -n1 || true)"
  [[ -n "$hit" ]] && { echo "$hit"; return 0; }
  return 1
}

for ABI in "${ABIS[@]}"; do
  BUILD_DIR="${BASE_BUILD_DIR}-${ABI}"
  JNI_DST="${ROOT_DIR}/${ANDROID_APP_MODULE}/src/main/jniLibs/${ABI}"
  rm -rf "$BUILD_DIR"; mkdir -p "$BUILD_DIR"

  echo "==> Configure ($ABI)"
  CMAKE_ARGS=(
    -D CMAKE_BUILD_TYPE="${BUILD_TYPE}"
    -D CMAKE_TOOLCHAIN_FILE="$ANDROID_NDK/build/cmake/android.toolchain.cmake"
    -D ANDROID_ABI="$ABI"
    -D ANDROID_PLATFORM="$ANDROID_API"
    -D BUILD_LIST="$BUILD_LIST"
    -D BUILD_JAVA=ON
    -D BUILD_opencv_java=ON
    -D ANT_EXECUTABLE="$ANT_EXEC"
    -D BUILD_SHARED_LIBS=ON
    -D BUILD_TESTS=OFF -D BUILD_PERF_TESTS=OFF -D BUILD_EXAMPLES=OFF
    -D OPENCV_SKIP_ANDROID_SDK=ON
    -D WITH_TIFF="${WITH_TIFF}" -D WITH_WEBP="${WITH_WEBP}" -D WITH_OPENEXR="${WITH_OPENEXR}" -D WITH_JASPER="${WITH_JASPER}"
    -D WITH_OPENJPEG="${WITH_OPENJPEG}" -D WITH_PNG="${WITH_PNG}"
    -D CMAKE_C_FLAGS_MINSIZEREL="$CFLAGS" -D CMAKE_CXX_FLAGS_MINSIZEREL="$CFLAGS"
    -D CMAKE_SHARED_LINKER_FLAGS_MINSIZEREL="$LDFLAGS"
    -Wno-dev
  )

  if [[ "$ABI" == "x86_64" ]]; then
    CMAKE_ARGS+=(
      -D CPU_BASELINE=
      -D CPU_DISPATCH=
      -D ENABLE_SSE=OFF -D ENABLE_SSE2=OFF -D ENABLE_SSE3=OFF -D ENABLE_SSSE3=OFF
      -D ENABLE_SSE41=OFF -D ENABLE_SSE42=OFF -D ENABLE_AVX=OFF -D ENABLE_AVX2=OFF
      -D ENABLE_AVX512=OFF -D ENABLE_POPCNT=OFF -D ENABLE_FMA3=OFF
      -D CMAKE_INTERPROCEDURAL_OPTIMIZATION=OFF
    )
  fi

  cmake -S "$SRC_DIR" -B "$BUILD_DIR" "${CMAKE_ARGS[@]}"

  echo "==> Detect java target"
  TARGET_HELP="$(cmake --build "$BUILD_DIR" --target help || true)"
  JAVA_TARGET=""
  if   echo "$TARGET_HELP" | grep -qE '(^| )opencv_java4( |$)'; then JAVA_TARGET="opencv_java4"
  elif echo "$TARGET_HELP" | grep -qE '(^| )opencv_java( |$)';  then JAVA_TARGET="opencv_java"
  fi
  [[ -n "$JAVA_TARGET" ]] || { echo "ERROR: No opencv_java/opencv_java4 target generated"; exit 1; }

  echo "==> Build $JAVA_TARGET for $ABI"
  cmake --build "$BUILD_DIR" --config "${BUILD_TYPE}" --target "$JAVA_TARGET" -j"$(getconf _NPROCESSORS_ONLN || echo 8)"

  echo "==> Copy .so files to jniLibs/$ABI"
  mkdir -p "$JNI_DST"

  # מצא את libopencv_java*.so בכל עץ הבנייה
  SO_JAVA="$(pick_best_so "$BUILD_DIR" "$ABI" 'libopencv_java*.so' || true)"
  if [[ -z "$SO_JAVA" ]]; then
    echo "ERROR: libopencv_java*.so not found for $ABI"
    echo "HINT: run 'find \"$BUILD_DIR\" -name \"libopencv_java*.so\" -print'"
    exit 1
  fi
  cp -f "$SO_JAVA" "$JNI_DST/"

  # תלויות שגרתיות – ניקח אותן מאותו עץ build (עדיפות לנתיב עם ABI)
  for dep in libopencv_core.so libopencv_imgproc.so libopencv_imgcodecs.so libjpeg.so libjpeg-turbo.so libpng.so libpng16.so libz.so; do
    SO_DEP="$(pick_best_so "$BUILD_DIR" "$ABI" "$dep" || true)"
    [[ -n "$SO_DEP" ]] && cp -n "$SO_DEP" "$JNI_DST/" || true
  done

  # strip
  STRIP_BIN=$(echo "$ANDROID_NDK"/toolchains/llvm/prebuilt/darwin-*/bin/llvm-strip)
  if [[ -x "$STRIP_BIN" ]]; then
    find "$JNI_DST" -maxdepth 1 -name '*.so' -print0 | xargs -0 -I{} "$STRIP_BIN" --strip-unneeded "{}" || true
  fi

  echo "==> Placed $(ls -1 "$JNI_DST"/*.so | wc -l | tr -d ' ') .so files under $JNI_DST"
done

echo
echo "==> DONE. Verify:"
echo "find ${ROOT_DIR}/${ANDROID_APP_MODULE}/src/main/jniLibs -type f -name '*.so' -ls"