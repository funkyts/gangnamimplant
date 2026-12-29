'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface ScrollSuggestionProps {
    slug: string;
    question: string;
}

/**
 * 글을 절반쯤 읽으면 다음 글 하나를 화면 아래에 권한다.
 * 휴대폰에서는 한 줄 띠, 넓은 화면에서는 오른쪽 아래 작은 박스.
 * 글 끝 추천 카드에 닿으면 같은 추천이 겹치지 않게 숨긴다.
 */
export default function ScrollSuggestion({ slug, question }: ScrollSuggestionProps) {
    const [visible, setVisible] = useState(false);
    const [dismissed, setDismissed] = useState(false);

    useEffect(() => {
        if (dismissed) return;
        const onScroll = () => {
            const total = document.documentElement.scrollHeight - window.innerHeight;
            const cards = document.getElementById('next-reads');
            const reachedCards = cards ? cards.getBoundingClientRect().top < window.innerHeight : false;
            setVisible(total > 0 && window.scrollY / total >= 0.45 && !reachedCards);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
        return () => window.removeEventListener('scroll', onScroll);
    }, [dismissed]);

    if (!visible || dismissed) return null;

    return (
        <aside
            aria-label="다음 글 추천"
            data-link-position="float"
            className="fixed inset-x-0 bottom-0 z-40 flex items-center border-t border-gray-200 bg-white pb-[env(safe-area-inset-bottom)] shadow-lg sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-80 sm:rounded-xl sm:border sm:pb-0"
        >
            <Link
                href={`/blog/${slug}/`}
                className="min-w-0 flex-1 truncate py-3 pl-4 text-sm font-semibold text-primary-700 sm:whitespace-normal sm:[word-break:keep-all]"
            >
                {question}
            </Link>
            <button
                type="button"
                onClick={() => setDismissed(true)}
                aria-label="추천 닫기"
                className="flex h-11 w-11 shrink-0 items-center justify-center text-gray-500 hover:text-gray-700"
            >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </aside>
    );
}
