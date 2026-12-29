import nextReads from '@/content/next-reads.json';
import { getPostBySlug, getRelatedPosts, type Post } from '@/lib/posts';

export interface NextRead {
    slug: string;
    question: string;
    title: string;
    image: string;
    imageAlt: string;
}

const MAP = nextReads as Record<string, { to: string; q: string }[]>;

function toNextRead(post: Post, question: string): NextRead {
    return {
        slug: post.slug,
        question,
        title: post.title,
        image: post.featuredImage,
        imageAlt: post.featuredImageAlt || post.title,
    };
}

/**
 * 글마다 정해 둔 "다음에 궁금해질 글" 2편 (content/next-reads.json).
 * 첫 번째가 주 추천이며 떠 있는 추천 박스도 이 글을 쓴다.
 * 지도에 없는 새 글은 같은 분류의 글로 채운다.
 */
export function getNextReads(post: Post): NextRead[] {
    const picked = (MAP[post.slug] || []).flatMap(({ to, q }) => {
        const target = getPostBySlug(to);
        return target ? [toNextRead(target, q)] : [];
    });
    if (picked.length > 0) return picked;
    return getRelatedPosts(post.slug, post.category, 2).map((p) => toNextRead(p, p.title));
}
