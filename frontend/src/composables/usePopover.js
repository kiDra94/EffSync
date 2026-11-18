import { ref, onBeforeUnmount } from 'vue';

/**
 * #147 FE5: a popover next to its button (the notification and account
 * menus). A click outside or Escape closes it; Escape gives the focus back
 * to the button.
 */
export function usePopover() {
    const open = ref(false);
    const root = ref(null);
    const trigger = ref(null);

    const onOutside = (event) => {
        if (!root.value?.contains(event.target)) hide(false);
    };

    function show() {
        open.value = true;
        document.addEventListener('pointerdown', onOutside);
    }

    function hide(returnFocus = true) {
        if (!open.value) return;
        open.value = false;
        document.removeEventListener('pointerdown', onOutside);
        // the trigger may be a component (UiIconButton) or an element
        if (returnFocus) (trigger.value?.$el ?? trigger.value)?.focus();
    }

    const toggle = () => (open.value ? hide() : show());

    function onKeydown(event) {
        if (event.key !== 'Escape' || !open.value) return;
        event.stopPropagation();
        hide();
    }

    onBeforeUnmount(() => document.removeEventListener('pointerdown', onOutside));

    return { open, root, trigger, show, hide, toggle, onKeydown };
}
