<script lang="ts">
	import { type AlbumResponseDto, type AssetResponseDto } from '$lib/immichFrameApi';
	import { format } from 'date-fns';
	import * as locale from 'date-fns/locale';
	import { configStore } from '$lib/stores/config.store';
	import { burnInOffsetStore, burnInShiftStore } from '$lib/stores/burnin.store';
	import Icon from './icon.svelte';
	import { mdiCalendar, mdiMapMarker, mdiAccount, mdiText, mdiImageAlbum, mdiTag } from '@mdi/js';

	interface Props {
		asset: AssetResponseDto;
		albums: AlbumResponseDto[];
		showLocation: boolean;
		showPhotoDate: boolean;
		showImageDesc: boolean;
		showPeopleDesc: boolean;
		showTagsDesc: boolean;
		showAlbumName: boolean;
		split: boolean;
	}

	let {
		asset,
		albums,
		showLocation,
		showPhotoDate,
		showImageDesc,
		showPeopleDesc,
		showTagsDesc,
		showAlbumName,
		split,
	}: Props = $props();

	function formatLocation(format: string, city?: string, state?: string, country?: string) {
		const locationParts: Array<string> = new Array();

		format.split(',').forEach((part) => {
			const trimmedPart = part.trim().toLowerCase();
			if (trimmedPart === 'city' && city) {
				locationParts.push(city);
			} else if (trimmedPart === 'state' && state) {
				locationParts.push(state);
			} else if (trimmedPart === 'country' && country) {
				locationParts.push(country);
			}
		});

		return Array.from(locationParts).join(', ');
	}
	let assetDate = $derived(asset.exifInfo?.dateTimeOriginal);
	let desc = $derived(asset.exifInfo?.description ?? '');
	let time = $derived(assetDate ? new Date(assetDate) : null);
	const selectedLocale = $configStore.language;

	const localeToUse =
		(selectedLocale && locale[selectedLocale as keyof typeof locale]) || locale.enUS;
	let formattedDate = $derived(
		time
			? format(time, $configStore.photoDateFormat ?? 'dd.MM.yyyy', { locale: localeToUse })
			: null
	);
	let location = $derived(
		formatLocation(
			$configStore.imageLocationFormat ?? 'City,State,Country',
			asset.exifInfo?.city ?? '',
			asset.exifInfo?.state ?? '',
			asset.exifInfo?.country ?? ''
		)
	);
	let availablePeople = $derived(asset.people?.filter((x) => x.name));
	let availableTags = $derived(asset.tags?.filter((x) => x.name));

	// Corner: 0=top-left, 1=top-right, 2=bottom-right, 3=bottom-left
	// AssetInfo home position is 2 (bottom-right); rotate by burn-in offset
	const infoCorner = $derived(() => (2 + $burnInOffsetStore) % 4);

	function cornerPositionClass(corner: number): string {
		if (corner === 0) return 'top-0 left-0';
		if (corner === 1) return 'top-0 right-0';
		if (corner === 2) return 'bottom-0 right-0';
		return 'bottom-0 left-0';
	}

	function cornerRoundingClass(corner: number): string {
		if (corner === 0) return 'rounded-br-2xl';
		if (corner === 1) return 'rounded-bl-2xl';
		if (corner === 2) return 'rounded-tl-2xl';
		return 'rounded-tr-2xl';
	}

	function cornerGradientClass(corner: number): string {
		const isLeft = corner === 0 || corner === 3;
		return isLeft
			? 'bg-gradient-to-r from-secondary from-0% pr-10'
			: 'bg-gradient-to-l from-secondary from-0% pl-10';
	}

	function cornerTextAlignClass(corner: number): string {
		return corner === 0 || corner === 3 ? 'text-left' : 'text-right';
	}
</script>

{#if showPhotoDate || showLocation || showImageDesc || showPeopleDesc || showTagsDesc || showAlbumName}
	<div
		id="imageinfo"
		class="immichframe_image_metadata absolute {cornerPositionClass(infoCorner())} z-100 text-primary p-1 {cornerTextAlignClass(infoCorner())}
		{$configStore.style == 'solid' ? 'bg-secondary ' + cornerRoundingClass(infoCorner()) : ''}
		{$configStore.style == 'transition' ? cornerGradientClass(infoCorner()) : ''}
		{$configStore.style == 'blur' ? 'backdrop-blur-lg ' + cornerRoundingClass(infoCorner()) : ''}	"
		style="transform: translate({$burnInShiftStore.x}px, {$burnInShiftStore.y}px)"
	>
		{#if showPhotoDate && formattedDate}
			<p id="photodate" class="info-item">
				<Icon path={mdiCalendar} class="info-icon" />
				<span class="info-text" class:short-text={split}>{formattedDate}</span>
			</p>
		{/if}
		{#if showImageDesc && desc}
			<p id="imagedescription" class="info-item">
				<Icon path={mdiText} class="info-icon" />
				<span class="info-text" class:short-text={split}>{desc}</span>
			</p>
		{/if}
		{#if showAlbumName && albums && albums.length > 0}
			<p id="imagealbums" class="info-item">
				<Icon path={mdiImageAlbum} />
				<span class="info-text" class:short-text={split}>{albums.map((x) => x.albumName).join(', ')}</span>
			</p>
		{/if}
		{#if showPeopleDesc && availablePeople && availablePeople.length > 0}
			<p id="peopledescription" class="info-item">
				<Icon path={mdiAccount} />
				<span class="info-text" class:short-text={split}>{availablePeople.map((x) => x.name).join(', ')}</span>
			</p>
		{/if}
		{#if showTagsDesc && availableTags && availableTags.length > 0}
			<p id="tagsdescription" class="info-item">
				<Icon path={mdiTag} />
				<span class="info-text" class:short-text={split}>{availableTags.map((x) => x.name).join(', ')}</span>
			</p>
		{/if}
		{#if showLocation && location}
			<p id="imagelocation" class="info-item">
				<Icon path={mdiMapMarker} />
				<span class="info-text" class:short-text={split}>{location}</span>
			</p>
		{/if}
	</div>
{/if}

<style>
	.info-item {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 0.2rem 0.5rem;
	}
	.info-text {
		max-width: 40vw;
		overflow: hidden;
		text-wrap: nowrap;
		text-overflow: ellipsis;
	}
	.short-text {
		max-width: 22vw;
	}
</style>
