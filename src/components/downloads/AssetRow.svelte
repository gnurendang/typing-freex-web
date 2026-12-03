<!--
  Typing FreeX — Official Website
  Copyright (C) 2026 Typing FreeX Contributors
  SPDX-License-Identifier: AGPL-3.0-only
-->
<script lang="ts">
  import type { ClassifiedAsset } from '@/lib/github/types';
  import { trackDownloadClick } from '@/lib/metrics/beacon';
  import PlatformIcon, { type PlatformIconName } from './PlatformIcon.svelte';

  interface Props {
    asset: ClassifiedAsset;
    highlighted?: boolean;
  }

  let { asset, highlighted = false }: Props = $props();

  const iconMeta = $derived.by((): { name: PlatformIconName; colorClass: string } => {
    switch (asset.format) {
      case 'AppImage':
        return { name: 'appimage', colorClass: 'text-[#3b6f8c]' };
      case 'DEB':
        return { name: 'deb', colorClass: 'text-[#a81d33]' };
      case 'Flatpak':
        return { name: 'flatpak', colorClass: 'text-[#4a90d9]' };
      case 'RPM':
        return { name: 'rpm', colorClass: 'text-[#51a2da]' };
      case 'NSIS Installer (.exe)':
      case 'MSI Installer (.msi)':
        return { name: 'windows', colorClass: 'text-[#0078d4]' };
      case 'macOS Disk Image (.dmg)':
        return { name: 'macos', colorClass: 'text-slate-900' };
      default:
        if (asset.os === 'linux') return { name: 'linux', colorClass: 'text-slate-800' };
        if (asset.os === 'windows') return { name: 'windows', colorClass: 'text-[#0078d4]' };
        if (asset.os === 'macos') return { name: 'macos', colorClass: 'text-slate-900' };
        return { name: 'package', colorClass: 'text-slate-500' };
    }
  });
</script>

<div class="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
  <div class="flex min-w-0 items-start gap-3.5">
    <div class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100/80">
      <PlatformIcon name={iconMeta.name} class={`h-5 w-5 ${iconMeta.colorClass}`} />
    </div>

    <div class="min-w-0 space-y-0.5">
      <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
        <span class="font-semibold text-slate-900">{asset.format}</span>
        {#if asset.arch !== 'unknown'}
          <span class="font-mono text-xs text-slate-500">{asset.arch}</span>
        {/if}
        {#if highlighted}
          <span class="text-xs font-semibold text-[#1d7bf2]">Recommended</span>
        {/if}
      </div>
      <p class="text-xs text-slate-600">{asset.description}</p>
      <p class="truncate font-mono text-xs text-slate-400">
        {asset.name} &middot; {asset.sizeFormatted}
        {#if asset.downloadCount > 0}
          &middot; {asset.downloadCount.toLocaleString('en-US')} downloads
        {/if}
      </p>
    </div>
  </div>

  <a
    href={asset.downloadUrl}
    rel="noopener noreferrer"
    onclick={() => trackDownloadClick(asset.os, asset.format)}
    class={`btn btn-sm shrink-0 rounded-lg ${
      highlighted
        ? 'border-[#1d7bf2] bg-[#1d7bf2] text-white hover:border-[#133b7c] hover:bg-[#133b7c]'
        : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50'
    }`}
  >
    <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
    </svg>
    <span>Download</span>
  </a>
</div>
