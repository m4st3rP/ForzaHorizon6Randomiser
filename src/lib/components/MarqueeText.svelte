<script lang="ts">
	let {
		text,
		class: className = ''
	}: {
		text: string;
		class?: string;
	} = $props();

	let containerEl = $state<HTMLSpanElement | null>(null);
	let textEl = $state<HTMLSpanElement | null>(null);
	let isOverflowing = $state(false);
	let durationSeconds = $state(6);

	function measure() {
		if (!containerEl || !textEl) return;
		const containerWidth = containerEl.clientWidth;
		const textWidth = textEl.scrollWidth;
		const overflowing = containerWidth > 0 && textWidth > containerWidth + 1;
		isOverflowing = overflowing;
		if (overflowing) {
			const distance = textWidth + 32;
			durationSeconds = Math.max(4, Number((distance / 40).toFixed(2)));
		}
	}

	$effect(() => {
		void text;
		if (!containerEl || !textEl) return;
		measure();
		if (typeof ResizeObserver === 'undefined') return;
		const observer = new ResizeObserver(() => measure());
		observer.observe(containerEl);
		observer.observe(textEl);
		return () => observer.disconnect();
	});
</script>

<span
	bind:this={containerEl}
	class={`marquee-viewport block min-w-0 flex-1 overflow-hidden ${isOverflowing ? 'marquee-mask' : ''} ${className}`}
	title={isOverflowing ? text : undefined}
	data-overflowing={isOverflowing ? 'true' : 'false'}
>
	<span
		class={isOverflowing ? 'marquee-track' : 'block whitespace-nowrap'}
		style={isOverflowing ? `--marquee-duration: ${durationSeconds}s;` : undefined}
	>
		<span class={isOverflowing ? 'inline-block shrink-0 pr-8 whitespace-nowrap' : 'inline-block whitespace-nowrap'}>
			<span bind:this={textEl} class="inline-block whitespace-nowrap">{text}</span>
		</span>
		{#if isOverflowing}
			<span aria-hidden="true" class="inline-block shrink-0 pr-8 whitespace-nowrap">{text}</span>
		{/if}
	</span>
</span>
