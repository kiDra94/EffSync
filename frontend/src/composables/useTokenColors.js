import { ref, onMounted, onBeforeUnmount } from 'vue';

/**
 * #147 FE7 (T131): the values of design tokens for code that can't use CSS
 * variables (Chart.js), read again whenever the theme on <html> changes.
 */
export function useTokenColors(names) {
    const read = () => {
        const style = getComputedStyle(document.documentElement);
        return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name).trim()]));
    };
    const colors = ref(read());
    let observer = null;

    onMounted(() => {
        colors.value = read();
        observer = new MutationObserver(() => { colors.value = read(); });
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    });
    onBeforeUnmount(() => observer?.disconnect());

    return colors;
}
