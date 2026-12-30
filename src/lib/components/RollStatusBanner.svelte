<script lang="ts">
    import type { FormattedRollDiagnostic, RecoveryActionId } from '$lib/domain/diagnostics';

    let {
        diagnostic,
        extraMessages = [],
        onaction
    }: {
        diagnostic: FormattedRollDiagnostic | null;
        extraMessages?: string[];
        onaction: (action: RecoveryActionId) => void;
    } = $props();
</script>

{#if diagnostic || extraMessages.length > 0}
    <div
        role="status"
        aria-labelledby={diagnostic ? 'roll-status-heading' : undefined}
        class="rounded-2xl border border-amber-500/40 bg-amber-950/35 p-4 md:p-5 text-amber-100 space-y-3 shadow-lg"
    >
        {#if diagnostic}
            <div class="flex items-start gap-3">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                    class="size-5 shrink-0 text-amber-400 mt-0.5"
                >
                    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                    <path d="M12 9v4" />
                    <path d="M12 17h.01" />
                </svg>
                <div class="min-w-0 flex-1 space-y-3">
                    <div class="flex flex-wrap items-baseline justify-between gap-2">
                        <p id="roll-status-heading" class="font-semibold text-amber-200 text-base">{diagnostic.headline}</p>
                        {#if diagnostic.subtitle}
                            <span class="text-xs font-medium text-amber-300/80 tabular-nums">{diagnostic.subtitle}</span>
                        {/if}
                    </div>
                    <ul class="space-y-2.5">
                        {#each diagnostic.issues as issue (issue.id + issue.message)}
                            <li class="rounded-xl bg-neutral-950/50 border border-amber-500/20 px-3.5 py-3 space-y-1.5">
                                <p class="text-sm text-amber-100 leading-relaxed">{issue.message}</p>
                                {#if issue.suggestion}
                                    <p class="text-xs text-amber-200/80 leading-relaxed">{issue.suggestion}</p>
                                {/if}
                                {#if issue.action}
                                    <div class="pt-1">
                                        <button
                                            type="button"
                                            onclick={() => onaction(issue.action!.id)}
                                            class="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 text-amber-100 hover:bg-amber-500/25 hover:border-amber-400/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 transition-colors cursor-pointer"
                                        >
                                            {issue.action.label}
                                        </button>
                                    </div>
                                {/if}
                            </li>
                        {/each}
                    </ul>
                </div>
            </div>
        {/if}
        {#if extraMessages.length > 0}
            <div class="{diagnostic ? 'border-t border-amber-500/20 pt-2.5' : ''} space-y-1">
                {#each extraMessages as message}
                    <p class="text-xs text-amber-200/90 leading-relaxed">{message}</p>
                {/each}
            </div>
        {/if}
    </div>
{/if}
