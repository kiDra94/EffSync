import { ref, onScopeDispose, getCurrentScope } from 'vue';

// FE3 review: one shared clock for relative times ("morgen fällig", "Noch 3 Std."),
// ticking every minute while any component uses it, so they update after midnight
const now = ref(new Date());
let users = 0;
let timer = null;

/**
 * The shared clock: the current time, updated every minute while a component
 * uses it.
 */
export function useNow() {
    users += 1;
    now.value = new Date();
    if (!timer) {
        timer = setInterval(() => { now.value = new Date(); }, 60 * 1000);
    }
    if (getCurrentScope()) {
        onScopeDispose(() => {
            users -= 1;
            if (users === 0) {
                clearInterval(timer);
                timer = null;
            }
        });
    }
    return now;
}
