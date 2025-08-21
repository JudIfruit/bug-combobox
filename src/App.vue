<script setup lang="ts">
import { computed, ref, watch, nextTick } from 'vue';
import {
  ComboboxRoot,
  ComboboxAnchor,
  ComboboxInput,
  ComboboxTrigger,
  ComboboxContent,
  ComboboxViewport,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxPortal,
} from 'reka-ui';

/* ==== Données locales (AUCUNE API) ==== */
type Row = { id: string; name: string };
const ALL: Row[] = Array.from({ length: 200 }, (_, i) => ({
  id: String(i + 1),
  name: `Item ${i + 1}`,
}));

/* ==== État ==== */
const isOpen = ref(false);
const search = ref('');
const LOADER_DELAY_MS = 320;

/* Afficher 20 au départ, charger par 20 ensuite */
const INITIAL_COUNT = 20;
const BATCH = 20;
const visibleCount = ref(INITIAL_COUNT);
const loading = ref(false);

/* ==== Filtrage + “pagination” locale ==== */
const filtered = computed(() => {
  const q = search.value.trim().toLowerCase();
  return q ? ALL.filter((r) => r.name.toLowerCase().includes(q)) : ALL;
});
const totalCount = computed(() => filtered.value.length);
const haveMore = computed(() => visibleCount.value < totalCount.value);
const visible = computed(() => filtered.value.slice(0, visibleCount.value));

/* Reset pagination + remonter en haut quand on tape */
const viewportRef = ref<HTMLElement | null>(null);
watch(search, async () => {
  visibleCount.value = Math.min(INITIAL_COUNT, totalCount.value);
  await nextTick();
  if (viewportRef.value) viewportRef.value.scrollTop = 0;
});

/* ==== Hauteur FIXE 100px (scroll garanti) ==== */
const viewportFixedStyle = {
  height: '100px',
  maxHeight: '300px',
  overflowY: 'auto',
};

/* ==== Scroll: +20 quand on touche le bas ==== */
function onViewportScroll(e: Event) {
  const el = e.target as HTMLElement;
  if (!el || loading.value || !haveMore.value) return;
  const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 6;
  if (nearBottom) loadMore();
}

function loadMore() {
  if (loading.value || !haveMore.value) return;
  loading.value = true;

  const el = viewportRef.value;
  // on capture la position AVANT d’ajouter
  const prevScrollHeight = el?.scrollHeight ?? 0;
  const prevScrollTop = el?.scrollTop ?? 0;

  setTimeout(async () => {
    // on ajoute 20 éléments
    visibleCount.value = Math.min(visibleCount.value + BATCH, totalCount.value);
    await nextTick();

    // on restaure la position pour que l’UI ne remonte pas
    if (el) {
      const delta = el.scrollHeight - prevScrollHeight;
      el.scrollTop = prevScrollTop + delta;
    }

    loading.value = false;
  }, LOADER_DELAY_MS); // mets 0 si tu veux instantané
}

/* À l’ouverture, on repart en haut */
watch(isOpen, async (open) => {
  if (open) {
    await nextTick();
    if (viewportRef.value) viewportRef.value.scrollTop = 0;
  }
});
</script>

<template>
  <!-- En haut de l’écran, centré horizontalement -->
  <div
    class="min-h-screen flex flex-col items-center pt-6 px-6 bg-[linear-gradient(135deg,#0b1220_0%,#0e152b_100%)]"
  >
    <ComboboxRoot
      v-model:open="isOpen"
      v-model:search-term="search"
      class="w-[360px] text-slate-200 font-sans"
    >
      <!-- Anchor sombre -->
      <ComboboxAnchor
        class="h-10 rounded-[10px] bg-[#0f172a] border border-[#26314f] flex items-center gap-2 px-[10px] shadow-[0_1px_0_rgba(255,255,255,0.05),0_8px_24px_rgba(0,0,0,0.35)] focus-within:outline-none focus-within:ring-1 focus-within:ring-sky-500"
      >
        <ComboboxInput
          class="w-full bg-transparent outline-none text-[13px] placeholder:text-[#94a3b8] text-slate-200"
          placeholder="Rechercher…"
        />
        <ComboboxTrigger class="text-[#94a3b8] select-none">⌄</ComboboxTrigger>
      </ComboboxAnchor>

      <!-- Menu en portal + popper -->
      <ComboboxPortal>
        <ComboboxContent
          position="popper"
          :side-offset="8"
          style="width: var(--reka-popper-anchor-width)"
          class="rounded-[12px] overflow-hidden mt-2 bg-[#0b1220] border border-[#26314f] shadow-[0_20px_40px_rgba(0,0,0,0.55),0_0_0_1px_rgba(255,255,255,0.04)] will-change-[opacity,transform] data-[side=top]:animate-slideDownAndFade data-[side=right]:animate-slideLeftAndFade data-[side=bottom]:animate-slideUpAndFade data-[side=left]:animate-slideRightAndFade"
        >
          <!-- Hauteur FIXE 100px + scroll -->
          <ComboboxViewport
            ref="viewportRef"
            class="p-2 overscroll-contain"
            :style="viewportFixedStyle"
            @scroll="onViewportScroll"
          >
            <ComboboxEmpty class="text-center text-xs text-[#94a3b8] py-4">
              Aucun résultat
            </ComboboxEmpty>

            <ComboboxItem
              v-for="row in visible"
              :key="row.id"
              :value="row.name"
              class="h-11 flex items-center gap-[10px] rounded-[10px] px-3 mx-[6px] my-[2px] cursor-pointer text-[13px] text-slate-200 hover:bg-[#111a32] data-[highlighted]:bg-[#0284c7] data-[highlighted]:text-white"
            >
              <ComboboxItemIndicator class="w-[18px] opacity-60"
                >✓</ComboboxItemIndicator
              >
              <span class="truncate">{{ row.name }}</span>
            </ComboboxItem>

            <!-- Footer: loader / message fin -->
            <div class="py-2 flex justify-center">
              <div
                v-if="loading"
                class="h-5 w-5 border-2 border-sky-400/70 border-t-transparent rounded-full animate-spin"
              ></div>
              <div v-else-if="haveMore" class="text-[11px] text-slate-400">
                Faites défiler pour charger plus…
              </div>
              <div v-else class="text-[11px] text-slate-500">Fin de liste</div>
            </div>
          </ComboboxViewport>
        </ComboboxContent>
      </ComboboxPortal>
    </ComboboxRoot>
  </div>
</template>
