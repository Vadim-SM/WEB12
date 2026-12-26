import { items } from './data.js';
import { requireElement } from './dom.js';
import { lookupItem } from './collection.js';
import { renderLookup } from './details.js';
function readItemId(search) {
    return new URLSearchParams(search).get('id');
}
renderLookup(lookupItem(items, readItemId(window.location.search)), {
    refs: {
        title: requireElement('#item-title', HTMLHeadingElement),
        crumb: requireElement('#crumb-current', HTMLLIElement),
        image: requireElement('#item-image', HTMLImageElement),
        caption: requireElement('#item-caption', HTMLElement),
        definitions: requireElement('#item-definitions', HTMLElement),
        description: requireElement('#item-description', HTMLParagraphElement),
        program: requireElement('#item-program', HTMLTableSectionElement),
    },
    content: requireElement('#item-content', HTMLElement),
    notFound: requireElement('#not-found', HTMLElement),
});
//# sourceMappingURL=details-page.js.map