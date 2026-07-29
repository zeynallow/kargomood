export function isActiveHref(currentUrl: string, href: string): boolean {
    const current = new URL(currentUrl, window.location.origin);
    const target = new URL(href, window.location.origin);

    const pathMatches = current.pathname === target.pathname || current.pathname.startsWith(`${target.pathname}/`);
    if (!pathMatches) {
        return false;
    }

    for (const [key, value] of target.searchParams) {
        if (current.searchParams.get(key) !== value) {
            return false;
        }
    }

    return true;
}
