<!--
  Typing FreeX — Official Website
  Copyright (C) 2026 Typing FreeX Contributors
  SPDX-License-Identifier: AGPL-3.0-only
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import {
    fetchReleasesSmart,
    isResultNewer,
    readCachedReleases,
    shouldBackgroundRevalidate,
    writeCachedReleases,
  } from '@/lib/github/client';
  import { getBrowserVisitorOs, type VisitorOs } from '@/lib/github/os-detect';
  import type { ClassifiedAsset, OperatingSystem, ReleaseEntry, ReleaseFetchResult } from '@/lib/github/types';
  import { trackDownloadClick } from '@/lib/metrics/beacon';
  import AssetRow from './AssetRow.svelte';
  import VerifyDrawer from './VerifyDrawer.svelte';
  import EmptyReleaseState from './EmptyReleaseState.svelte';
  import PlatformIcon from './PlatformIcon.svelte';

  interface Props {
    initialData: ReleaseFetchResult;
  }

  let { initialData }: Props = $props();

  let data = $state<ReleaseFetchResult>(initialData);
  let selectedTag = $state<string>(initialData.releases[0]?.tagName ?? '');
  let activeOs = $state<VisitorOs>('linux');
  let showPrereleases = $state<boolean>(true);
  let isRefreshing = $state<boolean>(false);
  let refreshNotice = $state<string>('');

  const visibleReleases = $derived(
    showPrereleases ? data.releases : data.releases.filter((r) => !r.isPrerelease),
  );

  const selectedRelease = $derived<ReleaseEntry | undefined>(
    visibleReleases.find((r) => r.tagName === selectedTag) ?? visibleReleases[0],
  );

  $effect(() => {
    if (selectedRelease && selectedTag !== selectedRelease.tagName) {
      selectedTag = selectedRelease.tagName;
    }
  });

  const osTabs: readonly { readonly id: VisitorOs; readonly label: string }[] = [
    { id: 'linux', label: 'GNU/Linux' },
    { id: 'windows', label: 'Windows' },
    { id: 'macos', label: 'macOS' },
  ];

  const activeOsLabel = $derived(
    osTabs.find((tab) => tab.id === activeOs)?.label ?? 'GNU/Linux',
  );

  function assetsForOs(release: ReleaseEntry, os: OperatingSystem): readonly ClassifiedAsset[] {
    return release.assets.filter((asset) => asset.os === os);
  }

  const currentOsAssets = $derived(
    selectedRelease ? assetsForOs(selectedRelease, activeOs) : [],
  );

  const recommendedAsset = $derived<ClassifiedAsset | undefined>(
    currentOsAssets.find((asset) => asset.isRecommendedDefault) ?? currentOsAssets[0],
  );

  const otherAssets = $derived(
    selectedRelease ? assetsForOs(selectedRelease, 'other') : [],
  );

  const verificationAssets = $derived(
    selectedRelease ? assetsForOs(selectedRelease, 'verification') : [],
  );

  const showTagSuffix = $derived(
    selectedRelease ? !selectedRelease.title.includes(selectedRelease.tagName) : false,
  );

  function formatDate(iso: string): string {
    if (!iso) return 'Unknown date';
    try {
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  }

  /**
   * Revalidates releases via Edge-cached `/api/releases` (with local dev fallback).
   * - `silent = true`: runs invisibly in background without flipping `isRefreshing` or showing errors.
   * - `silent = false`: triggered by explicit user click on "Refresh"; never wipes valid rendered releases on failure.
   */
  async function syncReleases(options: { force: boolean; silent: boolean }): Promise<void> {
    if (isRefreshing) return;
    if (!options.silent) {
      isRefreshing = true;
      refreshNotice = '';
    }

    try {
      const fresh = await fetchReleasesSmart({ forceRefresh: options.force });
      if (fresh.status === 'ok' || fresh.status === 'empty') {
        if (options.force || isResultNewer(fresh, data) || data.releases.length === 0) {
          data = fresh;
          if (!selectedTag && fresh.releases[0]) {
            selectedTag = fresh.releases[0].tagName;
          }
        }
        refreshNotice = '';
      } else if (!options.silent) {
        if (data.releases.length === 0) {
          data = fresh;
        } else {
          refreshNotice = 'Could not check for newer releases right now. Showing latest verified builds.';
        }
      }
    } finally {
      if (!options.silent) {
        isRefreshing = false;
      }
    }
  }

  onMount(() => {
    activeOs = getBrowserVisitorOs();

    // 1. Reconcile SSG initialData with persistent localStorage cache in 0ms (zero network).
    const cached = readCachedReleases();
    if (cached && isResultNewer(cached.result, data)) {
      data = { ...cached.result, source: 'cache' };
      if (!selectedTag && cached.result.releases[0]) {
        selectedTag = cached.result.releases[0].tagName;
      }
    } else if (data.status === 'ok' && data.source === 'build') {
      // Fresh event-driven SSG deploy wins immediately and warms localStorage.
      writeCachedReleases(data);
    }

    // 2. Only revalidate silently in the background if active data is stale (> 15 min) or came from snapshot/error.
    const needsBackgroundSync =
      data.status === 'error' ||
      data.source === 'snapshot' ||
      shouldBackgroundRevalidate(data.fetchedAt);

    if (needsBackgroundSync) {
      void syncReleases({ force: false, silent: true });
    }
  });
</script>

<div class="space-y-7 sm:space-y-8">
  {#if data.status === 'error' && data.releases.length === 0}
    <div role="alert" class="border-y border-amber-200 bg-amber-50/60 px-5 py-6 text-center text-sm text-amber-950">
      <p class="font-semibold">Unable to load releases right now.</p>
      <p class="mt-1 text-amber-900/80">Please wait a moment and try checking again.</p>
      <button
        type="button"
        onclick={() => syncReleases({ force: true, silent: false })}
        disabled={isRefreshing}
        class="btn btn-sm mt-4 min-h-[44px] rounded-lg border-amber-300 bg-white text-amber-950 hover:bg-amber-50 sm:min-h-0"
      >
        {isRefreshing ? 'Checking...' : 'Retry'}
      </button>
    </div>
  {:else if data.releases.length === 0}
    <EmptyReleaseState
      isChecking={isRefreshing}
      onRefresh={() => syncReleases({ force: true, silent: false })}
    />
  {:else if selectedRelease}
    <!-- Clean Inline Version Toolbar -->
    <div class="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
      <div>
        <div class="flex flex-wrap items-baseline gap-2.5">
          <h2 class="text-xl font-extrabold tracking-tight text-slate-900">{selectedRelease.title}</h2>
          {#if showTagSuffix}
            <span class="font-mono text-sm font-medium text-slate-600">{selectedRelease.tagName}</span>
          {/if}
        </div>
        <p class="mt-1 text-xs text-slate-600">
          Released {formatDate(selectedRelease.publishedAt)} &middot;
          {selectedRelease.isPrerelease ? 'Pre-release' : 'Stable'} &middot;
          GNU AGPL-3.0
        </p>
        {#if refreshNotice}
          <p role="status" class="mt-1.5 text-xs text-amber-800">{refreshNotice}</p>
        {/if}
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <label class="flex items-center gap-2 text-xs text-slate-600">
          <span>Version</span>
          <select
            bind:value={selectedTag}
            class="select select-sm select-bordered min-h-[36px] border-slate-300 bg-white font-mono text-xs text-slate-800 focus-visible:outline-2 focus-visible:outline-[#1d7bf2]"
            aria-label="Select Typing FreeX version"
          >
            {#each visibleReleases as rel (rel.id)}
              <option value={rel.tagName}>
                {rel.tagName}{rel.isPrerelease ? ' (Pre-release)' : ''}
              </option>
            {/each}
          </select>
        </label>

        <label class="flex min-h-[36px] cursor-pointer items-center gap-1.5 text-xs text-slate-600">
          <input type="checkbox" bind:checked={showPrereleases} class="checkbox checkbox-xs border-slate-400" />
          <span>Pre-releases</span>
        </label>

        <button
          type="button"
          onclick={() => syncReleases({ force: true, silent: false })}
          disabled={isRefreshing}
          class="btn btn-ghost btn-xs min-h-[36px] text-slate-600 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#1d7bf2]"
        >
          {isRefreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>
    </div>

    <!-- Primary Auto-Detected Recommended Installer Strip (Single Primary CTA per View) -->
    {#if recommendedAsset}
      <div class="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-[#f7f9fc] p-5 sm:flex-row sm:items-center sm:p-6">
        <div class="flex min-w-0 items-start gap-3.5 sm:gap-4">
          <div class="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-slate-900 ring-1 ring-slate-200/80">
            <PlatformIcon name={activeOs} class="h-5 w-5" />
          </div>

          <div class="min-w-0 space-y-1">
            <p class="text-xs font-semibold tracking-wide text-[#1d7bf2]">
              Recommended for {activeOsLabel}
            </p>
            <div class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span class="text-base font-bold text-slate-900">{recommendedAsset.format}</span>
              {#if recommendedAsset.arch !== 'unknown'}
                <span class="font-mono text-xs text-slate-600">({recommendedAsset.arch})</span>
              {/if}
              <span class="shrink-0 font-mono text-xs font-medium text-slate-600">
                &middot; {recommendedAsset.sizeFormatted}
              </span>
            </div>
            <p class="text-xs leading-relaxed text-slate-600">{recommendedAsset.description}</p>
            <p class="break-all font-mono text-[11px] leading-relaxed text-slate-500">
              {recommendedAsset.name}
            </p>
          </div>
        </div>

        <a
          href={recommendedAsset.downloadUrl}
          rel="noopener noreferrer"
          onclick={() => trackDownloadClick(recommendedAsset.os, recommendedAsset.format)}
          class="btn min-h-[44px] w-full shrink-0 rounded-xl border-[#1d7bf2] bg-[#1d7bf2] px-5 text-sm font-semibold text-white shadow-xs transition hover:border-[#133b7c] hover:bg-[#133b7c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d7bf2] sm:w-auto"
        >
          <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
          </svg>
          <span>Download for {activeOsLabel}</span>
        </a>
      </div>
    {/if}

    <!-- Clean Underline OS Tabs with Official OS Logos (WCAG AA Contrast & 44px Mobile Tap Height) -->
    <div role="tablist" aria-label="Select operating system" class="flex flex-wrap gap-x-5 gap-y-1 border-b border-slate-200 sm:gap-x-6">
      {#each osTabs as tab (tab.id)}
        {@const count = assetsForOs(selectedRelease, tab.id).length}
        <button
          type="button"
          role="tab"
          aria-selected={activeOs === tab.id}
          onclick={() => (activeOs = tab.id)}
          class={`-mb-px inline-flex min-h-[44px] items-center gap-2 border-b-2 px-0.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d7bf2] ${
            activeOs === tab.id
              ? 'border-[#1d7bf2] text-slate-900'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <PlatformIcon name={tab.id} class="h-4 w-4 shrink-0" />
          <span>{tab.label}</span>
          <span class="font-mono text-xs text-slate-500">({count})</span>
        </button>
      {/each}
    </div>

    <!-- Clean Divided Installer List (Quiet Chrome) -->
    <div>
      {#if currentOsAssets.length > 0}
        <div class="divide-y divide-slate-200">
          {#each currentOsAssets as asset (asset.id)}
            <AssetRow {asset} highlighted={asset.isRecommendedDefault} />
          {/each}
        </div>
      {:else}
        <p class="py-6 text-sm text-slate-600">
          No pre-built installers for this operating system in
          <span class="font-mono text-slate-800">{selectedRelease.tagName}</span>.
        </p>
      {/if}

      {#if otherAssets.length > 0}
        <div class="mt-6 border-t border-slate-200 pt-5">
          <h3 class="text-sm font-semibold text-slate-800">Other Files</h3>
          <div class="mt-2 divide-y divide-slate-200">
            {#each otherAssets as asset (asset.id)}
              <AssetRow {asset} />
            {/each}
          </div>
        </div>
      {/if}
    </div>

    <!-- Collapsible Integrity Verification -->
    <VerifyDrawer {verificationAssets} tagName={selectedRelease.tagName} />

    <!-- Responsive Sanitized GFM Release Notes -->
    <section class="border-t border-slate-200 pt-6">
      <h3 class="text-base font-bold text-slate-900">Release Notes ({selectedRelease.tagName})</h3>
      <div class="mt-3 min-w-0">
        <!-- Safe: rendered by strict allowlist HTML-escaped GFM serializer in src/lib/github/markdown.ts -->
        {@html selectedRelease.notesHtml}
      </div>
    </section>

    <!-- Release History Table -->
    {#if visibleReleases.length > 1}
      <section class="border-t border-slate-200 pt-6">
        <h3 class="mb-3 text-base font-bold text-slate-900">Previous Versions</h3>
        <div class="overflow-x-auto">
          <table class="table table-sm w-full">
            <thead>
              <tr class="border-b border-slate-200 text-slate-600">
                <th class="pl-0 font-medium">Version</th>
                <th class="font-medium">Released</th>
                <th class="font-medium">Channel</th>
                <th class="pr-0 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {#each visibleReleases as rel (rel.id)}
                <tr class="border-b border-slate-100">
                  <td class="pl-0 font-mono font-semibold text-slate-900">{rel.tagName}</td>
                  <td class="text-slate-600">{formatDate(rel.publishedAt)}</td>
                  <td class="text-xs text-slate-600">{rel.isPrerelease ? 'Pre-release' : 'Stable'}</td>
                  <td class="pr-0 text-right">
                    <button
                      type="button"
                      onclick={() => (selectedTag = rel.tagName)}
                      class="btn btn-xs btn-ghost text-[#1d7bf2]"
                    >
                      View
                    </button>
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </section>
    {/if}
  {:else}
    <!-- Explicit recovery state when only pre-releases exist and user unchecks Pre-releases -->
    <div class="border-y border-slate-200 py-8 text-center">
      <h2 class="text-xl font-bold tracking-tight text-slate-900">No stable releases yet</h2>
      <p class="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-slate-600">
        Only pre-release builds are currently published ({data.releases.length} available). Re-enable
        pre-releases to inspect and download them.
      </p>
      <div class="mt-5 flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onclick={() => (showPrereleases = true)}
          class="btn btn-sm min-h-[44px] rounded-lg border-[#1d7bf2] bg-[#1d7bf2] text-white hover:border-[#133b7c] hover:bg-[#133b7c] sm:min-h-0"
        >
          Show Pre-releases
        </button>
        <label class="flex min-h-[44px] cursor-pointer items-center gap-1.5 text-xs text-slate-600 sm:min-h-0">
          <input type="checkbox" bind:checked={showPrereleases} class="checkbox checkbox-xs border-slate-400" />
          <span>Pre-releases</span>
        </label>
      </div>
    </div>
  {/if}
</div>
