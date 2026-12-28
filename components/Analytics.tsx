import Script from 'next/script';
import { GA_MEASUREMENT_ID } from '@/lib/site-config';

/**
 * GA4 태그 + 병원 링크·전화 클릭 측정.
 * 운영 도메인에서만 켜진다 (localhost·Vercel 미리보기는 집계 제외).
 *
 * 이벤트
 * - hospital_link_click: 라이브치과 사이트로 나가는 링크 클릭
 * - phone_click: tel: 링크 클릭
 * link_position: footer / header / article / page
 */
const HOSPITAL_DOMAINS = ['livedentalcenter.com', 'liveliveh.com'];

const snippet = `
(function () {
  if (!/(^|\\.)gangnamimplant\\.com$/.test(location.hostname)) return;
  var id = ${JSON.stringify(GA_MEASUREMENT_ID)};
  var hospitals = ${JSON.stringify(HOSPITAL_DOMAINS)};
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id);
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.appendChild(s);

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var area = a.closest('footer, header, article');
    var position = area ? area.tagName.toLowerCase() : 'page';
    if (a.protocol === 'tel:') {
      window.gtag('event', 'phone_click', { link_position: position });
      return;
    }
    var host = a.hostname.replace(/^www\\./, '');
    if (hospitals.indexOf(host) !== -1) {
      window.gtag('event', 'hospital_link_click', {
        link_domain: host,
        link_url: a.href,
        link_position: position
      });
    }
  }, true);
})();
`;

export default function Analytics() {
    return (
        <Script
            id="ga4"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{ __html: snippet }}
        />
    );
}
