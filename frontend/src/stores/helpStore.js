import { defineStore } from 'pinia'
import { ref } from 'vue'
import { fetchHelpPages } from '@/api/help'
import { helpPageUrl } from '@/utils/helpPage'

/**
 * #50 (DOCS_GOALS.md H4): the pages of the manuals from the help API, asked
 * once per page load. A failed request is asked again the next time; until
 * then the help opens the manual's start page.
 */
export const useHelpStore = defineStore('help', () => {
    const pages = ref(null)
    let request = null

    function load() {
        if (pages.value) return Promise.resolve()
        request ??= fetchHelpPages()
            .then((list) => { pages.value = list })
            .catch(() => {})
            .finally(() => { request = null })
        return request
    }

    /** The manual's page for an app route, in a language. */
    const urlFor = (routeName, lang) => helpPageUrl(pages.value, { routeName, lang })

    return { pages, load, urlFor }
})
