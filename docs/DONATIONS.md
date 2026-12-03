# Configuring Donations (Trakteer)

Donation settings live in a single file: `src/config/donate.ts`.

## Current Official Channel
- **Trakteer Page**: `https://trakteer.id/gnurendang`
- **QR Asset**: `public/images/trakteer-qr.webp` (encoded as **lossless WebP** from the official Trakteer QR image so every QR module remains razor-sharp).

## Updating the QR Code or Link
1. If you regenerate your Trakteer QR image, convert it to **lossless WebP** (never lossy JPEG/WebP, which can blur QR edges) and save it to `public/images/trakteer-qr.webp`:
   ```bash
   python3 -c "from PIL import Image; Image.open('qr-code.png').save('public/images/trakteer-qr.webp', 'WEBP', lossless=True, method=6)"
   ```
2. Update `DONATE_CONFIG.trakteer.url` or caption text in `src/config/donate.ts` if needed.
