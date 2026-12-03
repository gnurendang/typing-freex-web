// Typing FreeX — Official Website
// Copyright (C) 2026 Typing FreeX Contributors
// SPDX-License-Identifier: AGPL-3.0-only

import type {
  Architecture,
  ClassifiedAsset,
  DistributionFormat,
  GitHubReleaseAssetRaw,
  OperatingSystem,
} from './types.ts';

export const ALLOWED_DOWNLOAD_PREFIX =
  'https://github.com/gnurendang/typing-freex/releases/download/';

export const ALLOWED_RELEASE_PAGE_PREFIX =
  'https://github.com/gnurendang/typing-freex/releases/';

export function isTrustedDownloadUrl(url: string): boolean {
  return url.startsWith(ALLOWED_DOWNLOAD_PREFIX);
}

export function isTrustedReleasePageUrl(url: string): boolean {
  return url.startsWith(ALLOWED_RELEASE_PAGE_PREFIX);
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kib = bytes / 1024;
  if (kib < 1024) return `${kib.toFixed(1)} KiB`;
  const mib = kib / 1024;
  return `${mib.toFixed(1)} MiB`;
}

export function detectArchitecture(filename: string): Architecture {
  const lower = filename.toLowerCase();
  if (lower.includes('universal')) return 'universal';
  if (lower.includes('aarch64') || lower.includes('arm64')) return 'arm64';
  if (
    lower.includes('x86_64') ||
    lower.includes('amd64') ||
    lower.includes('x64') ||
    lower.includes('win64')
  ) {
    return 'x86_64';
  }
  return 'unknown';
}

interface FormatSpec {
  readonly os: OperatingSystem;
  readonly format: DistributionFormat;
  readonly description: string;
  readonly isRecommendedDefault: boolean;
}

function classifyFormat(filename: string): FormatSpec {
  const lower = filename.toLowerCase();

  if (lower.endsWith('.asc') || lower.endsWith('.sig')) {
    return {
      os: 'verification',
      format: 'GPG Signature',
      description: 'Detached OpenPGP cryptographic signature',
      isRecommendedDefault: false,
    };
  }
  if (lower.includes('sha256')) {
    return {
      os: 'verification',
      format: 'SHA256 Checksums',
      description: 'SHA-256 integrity digest manifest',
      isRecommendedDefault: false,
    };
  }
  if (lower.includes('sha512')) {
    return {
      os: 'verification',
      format: 'SHA512 Checksums',
      description: 'SHA-512 integrity digest manifest',
      isRecommendedDefault: false,
    };
  }
  if (lower.endsWith('.appimage')) {
    return {
      os: 'linux',
      format: 'AppImage',
      description: 'Portable GNU/Linux bundle — run directly without installation',
      isRecommendedDefault: true,
    };
  }
  if (lower.endsWith('.deb')) {
    return {
      os: 'linux',
      format: 'DEB',
      description: 'Native package for Debian, Devuan, Ubuntu, MX Linux & derivatives',
      isRecommendedDefault: false,
    };
  }
  if (lower.endsWith('.flatpak')) {
    return {
      os: 'linux',
      format: 'Flatpak',
      description: 'Sandboxed cross-distro Flatpak bundle',
      isRecommendedDefault: false,
    };
  }
  if (lower.endsWith('.rpm')) {
    return {
      os: 'linux',
      format: 'RPM',
      description: 'Native package for Fedora, openSUSE & RHEL derivatives',
      isRecommendedDefault: false,
    };
  }
  if (lower.endsWith('.exe')) {
    return {
      os: 'windows',
      format: 'NSIS Installer (.exe)',
      description: 'Offline Windows installer with standard setup wizard',
      isRecommendedDefault: true,
    };
  }
  if (lower.endsWith('.msi')) {
    return {
      os: 'windows',
      format: 'MSI Installer (.msi)',
      description: 'Enterprise-friendly Windows Installer package',
      isRecommendedDefault: false,
    };
  }
  if (lower.endsWith('.dmg')) {
    return {
      os: 'macos',
      format: 'macOS Disk Image (.dmg)',
      description: 'Offline macOS application bundle — drag to Applications',
      isRecommendedDefault: true,
    };
  }
  if (lower.endsWith('.tar.gz') || lower.endsWith('.tgz')) {
    const os: OperatingSystem = lower.includes('darwin') || lower.includes('macos')
      ? 'macos'
      : lower.includes('win')
        ? 'windows'
        : 'linux';
    return {
      os,
      format: 'Archive (.tar.gz)',
      description: 'Compressed tarball archive',
      isRecommendedDefault: false,
    };
  }
  if (lower.endsWith('.zip')) {
    const os: OperatingSystem = lower.includes('darwin') || lower.includes('macos')
      ? 'macos'
      : lower.includes('linux')
        ? 'linux'
        : 'windows';
    return {
      os,
      format: 'Archive (.zip)',
      description: 'Compressed ZIP archive',
      isRecommendedDefault: false,
    };
  }

  return {
    os: 'other',
    format: 'Other',
    description: 'Additional release artifact',
    isRecommendedDefault: false,
  };
}

export function classifyAsset(raw: GitHubReleaseAssetRaw): ClassifiedAsset | null {
  if (!isTrustedDownloadUrl(raw.browser_download_url)) {
    return null;
  }

  const spec = classifyFormat(raw.name);
  const arch = spec.os === 'verification' ? 'unknown' : detectArchitecture(raw.name);

  return {
    id: raw.id,
    name: raw.name,
    sizeBytes: raw.size,
    sizeFormatted: formatBytes(raw.size),
    downloadCount: raw.download_count,
    downloadUrl: raw.browser_download_url,
    os: spec.os,
    format: spec.format,
    arch,
    description: spec.description,
    isRecommendedDefault: spec.isRecommendedDefault,
  };
}
