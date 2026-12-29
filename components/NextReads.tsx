import Image from 'next/image';
import Link from 'next/link';
import type { NextRead } from '@/lib/next-reads';

/** 글 끝(참고 자료 앞)에 들어가는 다음 글 카드 2장. 본문에서는 <NextReads /> 로 부른다. */
export default function NextReads({ items }: { items: NextRead[] }) {
    if (items.length === 0) return null;

    return (
        <section id="next-reads" data-link-position="card" aria-labelledby="next-reads-title" className="not-prose my-12">
            <p id="next-reads-title" className="mb-4 text-xl font-bold text-gray-900">
                다음에 궁금해질 이야기
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {items.map((item) => (
                    <Link
                        key={item.slug}
                        href={`/blog/${item.slug}/`}
                        className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow hover:shadow-lg"
                    >
                        {item.image && (
                            <span className="relative block aspect-video w-full bg-gray-100">
                                <Image
                                    src={item.image}
                                    alt={item.imageAlt}
                                    fill
                                    className="object-cover"
                                    sizes="(max-width: 640px) 100vw, 400px"
                                    loading="lazy"
                                />
                            </span>
                        )}
                        <span className="flex flex-1 flex-col p-4">
                            <span className="text-lg font-bold leading-snug text-gray-900 [word-break:keep-all] group-hover:text-primary-700">
                                {item.question}
                            </span>
                            {item.question !== item.title && (
                                <span className="mt-2 text-sm leading-relaxed text-gray-600 [word-break:keep-all]">
                                    {item.title}
                                </span>
                            )}
                        </span>
                    </Link>
                ))}
            </div>
        </section>
    );
}
