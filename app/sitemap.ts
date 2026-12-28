import type { MetadataRoute } from 'next';
import { getAllPostSlugs, getPostBySlug, getAllCategories } from '@/lib/posts';
import { SITE, getCategorySlug } from '@/lib/site-config';

function absUrl(maybeRelative: string): string {
    if (!maybeRelative) return SITE.url;
    if (maybeRelative.startsWith('http')) return maybeRelative;
    return `${SITE.url}${maybeRelative.startsWith('/') ? '' : '/'}${maybeRelative}`;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const postSlugs = getAllPostSlugs();

    const posts: MetadataRoute.Sitemap = postSlugs.map((slug) => {
        const post = getPostBySlug(slug);
        const lastMod = post?.dateModified || post?.publishedAt || new Date().toISOString();
        const entry: MetadataRoute.Sitemap[number] = {
            url: `${SITE.url}/blog/${slug}/`,
            lastModified: lastMod,
        };
        if (post?.featuredImage) {
            (entry as Record<string, unknown>).images = [absUrl(post.featuredImage)];
        }
        return entry;
    });

    const staticRoutes: MetadataRoute.Sitemap = ['', '/about/', '/contact/'].map((route) => ({
        url: `${SITE.url}${route}`,
        lastModified: new Date().toISOString(),
    }));

    // 여러 카테고리가 같은 허브로 모이므로 slug 기준으로 중복 제거
    const categorySlugs = Array.from(new Set(getAllCategories().map(getCategorySlug)));
    const categoryHubs: MetadataRoute.Sitemap = categorySlugs.map((slug) => ({
        url: `${SITE.url}/blog/category/${slug}/`,
        lastModified: new Date().toISOString(),
    }));

    return [...staticRoutes, ...categoryHubs, ...posts];
}
