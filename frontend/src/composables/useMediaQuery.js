import { ref, onMounted, onBeforeUnmount } from 'vue';

/** #147 FE5: whether a media query matches, kept up to date (false without matchMedia). */
export function useMediaQuery(query) {
    const matches = ref(false);
    let list = null;
    const update = () => { matches.value = list.matches; };

    onMounted(() => {
        if (typeof window.matchMedia !== 'function') return;
        list = window.matchMedia(query);
        update();
        list.addEventListener('change', update);
    });
    onBeforeUnmount(() => list?.removeEventListener('change', update));

    return matches;
}

/** The width below which the sidebar gives way to the bottom bar (decision Q12). */
export const PHONE_QUERY = '(max-width: 900px)';
