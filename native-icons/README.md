# Blazzy Tales icon assets

Web icons are linked from index.html and manifest.webmanifest. The original supplied 1024px JPEG is kept at assets/icons/source.jpeg; all derived PNGs are lossless.

## iOS / iPadOS

Copy ios/AppIcon.appiconset into your Xcode Assets.xcassets catalog and select AppIcon as the app icon. Includes iPhone, iPad, and the opaque 1024px App Store icon. These are traditional raster app icons, not layered Icon Composer assets.

## Android

Merge android/res into the native app's res directory. Set android:icon="@mipmap/ic_launcher" in AndroidManifest.xml. Legacy launcher icons cover mdpi through xxxhdpi; API 26+ uses an adaptive foreground and background. The complete artwork is inset inside the adaptive safe circle. No generated monochrome themed icon is supplied because the detailed illustration does not translate reliably to a single-color silhouette.

## Regeneration

Requires ImageMagick on PATH. Run `node scripts/generate-icons.js` to regenerate or pass a replacement source image as the first argument.

The supplied illustration already has rounded corners on a white background. These are preserved in the raster exports. Native platforms apply their own icon masks; maskable/adaptive exports include padding to protect the artwork.
