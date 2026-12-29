import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import Image from 'next/image';
import type { Metadata } from 'next';
import { getPostBySlug, getAllPostSlugs, getRelatedPosts } from '@/lib/posts';
import { getPostJsonLdGraph } from '@/lib/schema';
import { SITE, REVIEWER, getCategorySlug } from '@/lib/site-config';
import { extractHeadings } from '@/lib/toc';
import Link from 'next/link';
import TableOfContents from '@/components/TableOfContents';
import PostCard from '@/components/PostCard';
import MedicalReviewerBox from '@/components/MedicalReviewerBox';
import MedicalDisclaimer from '@/components/MedicalDisclaimer';
import ScrollSuggestion from '@/components/ScrollSuggestion';

interface PageProps {
    params: { slug: string };
}

export async function generateStaticParams() {
    const slugs = getAllPostSlugs();
    return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const post = getPostBySlug(params.slug);
    if (!post) {
        return { title: '페이지를 찾을 수 없습니다' };
    }

    const url = `${SITE.url}/blog/${params.slug}/`;
    const ogImage = post.featuredImage
        ? post.featuredImage.startsWith('http')
            ? post.featuredImage
            : `${SITE.url}${post.featuredImage}`
        : `${SITE.url}${SITE.defaultOgImage}`;

    return {
        title: post.title,
        description: post.description,
        openGraph: {
            type: 'article',
            url,
            title: post.title,
            description: post.description,
            images: [
                {
                    url: ogImage,
                    width: 1200,
                    height: 675,
                    alt: post.featuredImageAlt || post.title,
                },
            ],
            ...(post.publishedAt && { publishedTime: post.publishedAt }),
            ...(post.dateModified && { modifiedTime: post.dateModified }),
            authors: [`${SITE.url}/about/`],
        },
        twitter: {
            card: 'summary_large_image',
            title: post.title,
            description: post.description,
            images: [ogImage],
        },
        alternates: { canonical: url },
    };
}

function formatDate(dateString?: string) {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
}

export default function BlogPost({ params }: PageProps) {
    const post = getPostBySlug(params.slug);
    if (!post) {
        notFound();
    }

    const relatedPosts = getRelatedPosts(params.slug, post.category, 3);
    const jsonLd = getPostJsonLdGraph(post, params.slug);

    const publishedDisplay = formatDate(post.publishedAt);
    const modifiedDisplay = formatDate(post.dateModified);
    const showModified = modifiedDisplay && modifiedDisplay !== publishedDisplay;
    const headings = extractHeadings(post.content);
    const reviewerName = post.reviewer?.name || REVIEWER.name;
    const reviewerTitle = post.reviewer?.title || REVIEWER.jobTitle;
    const reviewerOrg = post.reviewer?.organization || REVIEWER.organization;

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            <article className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-8">
                        <header className="mb-8">
                            <nav className="text-sm text-gray-500 mb-4" aria-label="빵부스러기">
                                <Link href="/" className="hover:text-primary-600">홈</Link>
                                <span className="mx-1.5">/</span>
                                {post.category && (
                                    <>
                                        <Link
                                            href={`/blog/category/${getCategorySlug(post.category)}/`}
                                            className="hover:text-primary-600"
                                        >
                                            {post.category}
                                        </Link>
                                        <span className="mx-1.5">/</span>
                                    </>
                                )}
                                <span className="text-gray-700">{post.title.length > 25 ? post.title.slice(0, 24) + '…' : post.title}</span>
                            </nav>
                            {post.category && (
                                <div className="mb-4">
                                    <Link
                                        href={`/blog/category/${getCategorySlug(post.category)}/`}
                                        className="inline-block px-3 py-1 text-sm font-medium text-primary-700 bg-primary-50 hover:bg-primary-100 rounded-full transition-colors"
                                    >
                                        {post.category}
                                    </Link>
                                </div>
                            )}
                            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4 leading-tight">
                                {post.title}
                            </h1>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-600">
                                {publishedDisplay && (
                                    <time dateTime={post.publishedAt}>{publishedDisplay} 발행</time>
                                )}
                                {showModified && (
                                    <>
                                        <span>·</span>
                                        <time dateTime={post.dateModified}>
                                            {modifiedDisplay} 업데이트
                                        </time>
                                    </>
                                )}
                            </div>
                            <p className="mt-2 text-sm text-gray-700">
                                감수 {reviewerName} {reviewerTitle}({reviewerOrg})
                            </p>
                        </header>

                        {post.featuredImage && (
                            <figure className="mb-8">
                                <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-gray-100">
                                    <Image
                                        src={post.featuredImage}
                                        alt={post.featuredImageAlt || post.title}
                                        fill
                                        className="object-cover"
                                        priority
                                        sizes="(max-width: 1024px) 100vw, 66vw"
                                    />
                                </div>
                                <figcaption className="mt-2 text-xs text-gray-500">
                                    이해를 돕기 위해 AI로 만든 이미지입니다.
                                </figcaption>
                            </figure>
                        )}

                        <TableOfContents headings={headings} variant="mobile" />

                        <div className="prose prose-lg max-w-none prose-headings:scroll-mt-24 prose-a:[overflow-wrap:anywhere]">
                            <MDXRemote
                                source={post.content}
                                options={{
                                    mdxOptions: {
                                        remarkPlugins: [remarkGfm],
                                        rehypePlugins: [rehypeSlug],
                                    },
                                }}
                            />
                        </div>

                        <MedicalDisclaimer />

                        <MedicalReviewerBox
                            reviewer={post.reviewer}
                            lastReviewed={post.lastReviewed}
                        />
                    </div>

                    <aside className="lg:col-span-4">
                        <TableOfContents headings={headings} variant="desktop" />
                    </aside>
                </div>

                {relatedPosts.length > 0 && (
                    <section className="mt-16 pt-16 border-t border-gray-200">
                        <h2 className="text-2xl font-bold text-gray-900 mb-8">관련 글</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {relatedPosts.map((relatedPost) => (
                                <PostCard
                                    key={relatedPost.slug}
                                    slug={relatedPost.slug}
                                    title={relatedPost.title}
                                    description={relatedPost.description}
                                    category={relatedPost.category}
                                    publishedAt={relatedPost.publishedAt}
                                    featuredImage={relatedPost.featuredImage}
                                />
                            ))}
                        </div>
                    </section>
                )}
            </article>

            <ScrollSuggestion
                posts={relatedPosts.map((p) => ({
                    slug: p.slug,
                    title: p.title,
                    category: p.category,
                }))}
            />
        </>
    );
}
