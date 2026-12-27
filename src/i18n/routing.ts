import {defineRouting} from 'next-intl/routing';
import {createNavigation} from 'next-intl/navigation';
 
export const routing = defineRouting({
  locales: ['en', 'es', 'pt'],
 
  defaultLocale: 'en',
  // Hreflang comes from page metadata; the proxy header points x-default to a 404.
  alternateLinks: false
});
 
export const {Link, redirect, usePathname, useRouter} =
  createNavigation(routing);
