import Link from "next/link";
import { Section, Button, Note } from "@/components/ui/primitives";
import { PageHero, Breadcrumbs, FeatureCard, CardGrid, Steps, Faq, ContactBand } from "@/components/ui/blocks";
import { Icon } from "@/components/ui/Icon";
import { JsonLd, serviceJsonLd, faqJsonLd, breadcrumbJsonLd } from "@/lib/jsonld";
import { site } from "@/content/site";
import { cleaningSegments, cleaningFlow, cleaningPricingNote, cleaningHours, cleaningPhotos, yen, type CleaningSegment, type CleaningPhoto, type PriceTable as PriceTableData } from "@/content/cleaning";

/** 写真が入るまでの枠。何を撮るかをキャプションに書く。 */
export function PhotoFrame({ photo, caption, ratio = "aspect-[4/3]", priority = false }: { photo?: CleaningPhoto; caption?: string; ratio?: string; priority?: boolean }) {
  if (photo) {
    return (
      <figure className="overflow-hidden rounded-sm border border-line bg-surface">
        <div className={`${ratio} overflow-hidden`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading={priority ? "eager" : "lazy"} decoding="async" className="h-full w-full object-cover" />
        </div>
        <figcaption className="px-3 py-2 text-[12.5px] text-muted">{photo.caption}</figcaption>
      </figure>
    );
  }
  return (
    <figure className="overflow-hidden rounded-sm border border-line">
      <div className={`${ratio} grid place-items-center bg-surface`} aria-hidden="true">
        <span className="text-[12px] text-muted">写真</span>
      </div>
      <figcaption className="px-3 py-2 text-[12.5px] text-muted">{caption}</figcaption>
    </figure>
  );
}

const asPhoto = (p: string | CleaningPhoto) => (typeof p === "string" ? { caption: p } : { photo: p });

/** トップページ用：現場写真の帯（各ページへの導線を兼ねる） */
export function CleaningPhotoStrip() {
  const items: Array<{ photo: CleaningPhoto; href: string; label: string }> = [
    { photo: cleaningPhotos.airconCassette, href: "/cleaning/aircon", label: "エアコンクリーニング" },
    { photo: cleaningPhotos.facilityWindow, href: "/cleaning/store", label: "店舗・施設の定期清掃" },
    { photo: cleaningPhotos.storeBar, href: "/cleaning/store", label: "飲食店の閉店後清掃" },
    { photo: cleaningPhotos.outdoorTruck, href: "/cleaning/outdoor", label: "草刈り・屋外作業" },
  ];
  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((it) => (
        <li key={it.photo.src}>
          <Link href={it.href} className="group block overflow-hidden rounded-sm border border-line bg-surface">
            <div className="aspect-[4/3] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={it.photo.src} alt={it.photo.alt} width={it.photo.width} height={it.photo.height} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
            </div>
            <p className="flex items-center justify-between gap-2 px-3 py-2 text-[13px] font-bold text-heading">{it.label}<Icon name="arrow" size={14} className="shrink-0 text-action transition-transform group-hover:translate-x-0.5" /></p>
          </Link>
        </li>
      ))}
    </ul>
  );
}


/* ─────────────────────────────────────────────────────────────
 * 入口カード（お客様の立場から探す）
 * 設計意図：
 * - 「個人のお客様」「店舗・施設・オーナーの方」の2群に分け、自分の列をすぐ見つけられるようにする
 * - カードの第一情報を「料金の起点」と「作業時間」にする（見積の不安を先に消す＝クリックの理由をつくる）
 * - カード全体をリンクにし、CTAは「料金を見る」と明示。写真枠は用意でき次第 image で差し替え
 * ───────────────────────────────────────────────────────────── */
export function SegmentCard({ s, priority = false }: { s: CleaningSegment; priority?: boolean }) {
  return (
    <Link
      href={s.path}
      className="group relative flex h-full flex-col overflow-hidden rounded-sm border border-line bg-card transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-accent hover:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.25)] motion-reduce:hover:translate-y-0"
    >
      {/* 写真枠（写真が入るまではピクトのタイル） */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface">
        {s.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.image} alt="" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" loading={priority ? "eager" : "lazy"} />
        ) : (
          <div className="grid h-full w-full place-items-center">
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-accent-soft text-accent"><Icon name={s.icon} size={34} /></span>
          </div>
        )}
        {s.badge && <span className="absolute left-3 top-3 rounded-sm bg-bg/95 px-2 py-1 text-[11.5px] font-bold text-accent">{s.badge}</span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[18px] font-bold leading-snug text-heading">{s.name}</h3>
        <p className="mt-1.5 text-[13.5px] leading-[1.7] text-muted">{s.cardText ?? s.description.split("。")[0] + "。"}</p>
        <dl className="mt-4 grid grid-cols-2 gap-2 text-[12.5px]">
          {s.priceFrom && <div className="rounded-sm bg-surface px-3 py-2"><dt className="text-muted">料金</dt><dd className="num mt-0.5 text-[15px] font-bold text-heading">{s.priceFrom}</dd></div>}
          {s.timeFrom && <div className="rounded-sm bg-surface px-3 py-2"><dt className="text-muted">作業時間</dt><dd className="num mt-0.5 text-[13.5px] font-bold text-heading">{s.timeFrom}</dd></div>}
        </dl>
        <span className="mt-4 inline-flex items-center gap-1 text-[14px] font-bold text-action">{s.priceTable ? "料金表を見る" : "詳しく見る"} <Icon name="arrow" size={16} className="transition-transform group-hover:translate-x-0.5" /></span>
      </div>
    </Link>
  );
}

export function SegmentGroups() {
  const home = cleaningSegments.filter((s) => s.group === "home");
  const business = cleaningSegments.filter((s) => s.group === "business");
  return (
    <div className="grid gap-10">
      <div>
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-[17px] font-bold text-heading"><span className="num mr-2 text-[12px] font-semibold tracking-wider text-accent">01</span>ご家庭の方</h3>
          <p className="text-[13px] text-muted">料金表あり。写真を送れば当日中にお見積り</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {home.map((s, i) => <SegmentCard key={s.slug} s={s} priority={i === 0} />)}
          <a href={site.line.business} className="group flex h-full flex-col justify-between rounded-sm border border-accent bg-accent-soft p-5 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.25)] motion-reduce:hover:translate-y-0">
            <div>
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-bg text-accent"><Icon name="camera" size={24} /></span>
              <h3 className="mt-4 text-[18px] font-bold leading-snug text-heading">どれか迷ったら、写真を送ってください</h3>
              <p className="mt-1.5 text-[13.5px] leading-[1.7] text-ink">エアコンもキッチンもまとめて、気になる場所の写真を数枚。営業時間内は原則30分以内に返信し、当日中に金額と所要時間をお伝えします。見積は無料、しつこい営業はしません。</p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-[14px] font-bold text-action"><Icon name="line" size={18} />LINEで写真を送る <Icon name="arrow" size={16} className="transition-transform group-hover:translate-x-0.5" /></span>
          </a>
        </div>
      </div>
      <div>
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-[17px] font-bold text-heading"><span className="num mr-2 text-[12px] font-semibold tracking-wider text-accent">02</span>店舗・施設・オーナーの方</h3>
          <p className="text-[13px] text-muted">面積・頻度・時間帯でお見積り。深夜・早朝の作業に対応</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {business.map((s) => <SegmentCard key={s.slug} s={s} />)}
        </div>
      </div>
    </div>
  );
}

/** 料金表（税込・作業時間つき）。スマホでは横スクロールではなく、行をカード状に積む */
export function PriceTable({ table, compact = false }: { table: PriceTableData; compact?: boolean }) {
  const hasSecond = table.rows.some((r) => r.second);
  return (
    <div>
      {!compact && table.lead && <p className="mb-4 max-w-[70ch] text-[14px] leading-[1.8] text-muted">{table.lead}</p>}
      {/* PC：表 */}
      <div className="hidden overflow-hidden rounded-sm border border-line sm:block">
        <table className="w-full border-collapse text-left text-[14.5px]">
          <caption className="sr-only">{table.title}</caption>
          <thead className="bg-surface text-[12.5px] text-muted">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">メニュー</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 text-right font-semibold">料金（税込）</th>
              {hasSecond && <th scope="col" className="whitespace-nowrap px-4 py-3 text-right font-semibold">2台目以降</th>}
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-semibold">作業時間の目安</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line bg-bg">
            {table.rows.map((r) => (
              <tr key={r.name} className="align-top">
                <th scope="row" className="px-4 py-3.5 font-bold text-heading">{r.name}{r.note && <span className="mt-0.5 block text-[12.5px] font-normal text-muted">{r.note}</span>}</th>
                <td className="num whitespace-nowrap px-4 py-3.5 text-right text-[17px] font-bold text-heading">
                  {r.listPrice && <span className="mr-2 text-[12.5px] font-normal text-muted line-through">{yen(r.listPrice)}</span>}
                  {yen(r.price)}{r.priceSuffix && <span className="text-[12px] font-normal text-muted">{r.priceSuffix}</span>}
                  {r.offLabel && <span className="ml-2 rounded-sm bg-engi px-1.5 py-0.5 align-middle text-[11px] font-bold text-white">{r.offLabel}</span>}
                </td>
                {hasSecond && <td className="num whitespace-nowrap px-4 py-3.5 text-right text-[15px] text-ink">{r.second ? yen(r.second) : "—"}</td>}
                <td className="num whitespace-nowrap px-4 py-3.5 text-ink">{r.time}{r.staff && <span className="ml-1.5 text-[12px] text-muted">{r.staff}</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* スマホ：行カード */}
      <ul className="grid gap-2 sm:hidden">
        {table.rows.map((r) => (
          <li key={r.name} className="rounded-sm border border-line bg-bg p-4">
            <p className="text-[15px] font-bold text-heading">{r.name}</p>
            {r.note && <p className="mt-0.5 text-[12.5px] text-muted">{r.note}</p>}
            <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              {r.listPrice && <span className="num text-[12.5px] text-muted line-through">{yen(r.listPrice)}</span>}
              <span className="num text-[19px] font-bold text-heading">{yen(r.price)}{r.priceSuffix && <span className="text-[12px] font-normal text-muted">{r.priceSuffix}</span>}</span>
              {r.offLabel && <span className="rounded-sm bg-engi px-1.5 py-0.5 text-[11px] font-bold text-white">{r.offLabel}</span>}
              {r.second && <span className="num text-[12.5px] text-muted">2台目以降 {yen(r.second)}</span>}
            </div>
            <p className="num mt-1 text-[12.5px] text-muted"><Icon name="clock" size={13} className="mr-1 inline-block align-[-2px] text-accent" />{r.time}{r.staff && `・${r.staff}`}</p>
          </li>
        ))}
      </ul>
      {!compact && table.notes.length > 0 && (
        <ul className="mt-3 grid gap-1 text-[12.5px] leading-[1.7] text-muted">
          {table.notes.map((n) => <li key={n}>※ {n}</li>)}
        </ul>
      )}
    </div>
  );
}

/** 営業時間・受付（清掃） */
export function CleaningHours({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return <p className="num text-[12.5px] text-muted">営業時間 {cleaningHours.office}（{cleaningHours.officeNote}）／お問い合わせ受付 {cleaningHours.reception}（LINE・フォーム）。{cleaningHours.work}。</p>;
  }
  return (
    <dl className="grid gap-3 rounded-sm border border-line bg-bg p-5 text-[14px] sm:grid-cols-3">
      <div><dt className="text-[12.5px] text-muted">営業時間</dt><dd className="num mt-0.5 text-[17px] font-bold text-heading">{cleaningHours.office}</dd><dd className="text-[12.5px] text-muted">{cleaningHours.officeNote}</dd></div>
      <div><dt className="text-[12.5px] text-muted">お問い合わせ受付</dt><dd className="num mt-0.5 text-[17px] font-bold text-heading">{cleaningHours.reception}</dd><dd className="text-[12.5px] text-muted">LINE・フォーム。営業時間外は翌営業時間に返信</dd></div>
      <div><dt className="text-[12.5px] text-muted">作業時間帯</dt><dd className="mt-0.5 text-[15px] font-bold text-heading">深夜・早朝・土日祝も対応</dd><dd className="text-[12.5px] text-muted">店舗は閉店後、ご家庭は日中が中心</dd></div>
    </dl>
  );
}

/** 写真で見積（家庭向けの主CTA） */
export function PhotoQuoteBand({ what }: { what: string }) {
  return (
    <div className="grid gap-5 rounded-sm border border-accent bg-bg p-6 sm:grid-cols-[1fr_auto] sm:items-center sm:p-7">
      <div>
        <p className="flex items-center gap-2 text-[17px] font-bold text-heading"><Icon name="camera" size={20} className="text-accent" />写真を送るだけで、当日中にお見積り</p>
        <p className="mt-1.5 text-[14px] leading-[1.8] text-muted">{what}の写真を数枚、LINEで送ってください。営業時間内なら原則30分以内に一次回答し、当日中に金額と所要時間をお伝えします。現地での見積も無料です。</p>
      </div>
      <div className="grid gap-2 sm:min-w-[220px]">
        <Button href={site.line.business} size="lg"><Icon name="line" size={20} />LINEで写真を送る</Button>
        <Button href="/cleaning/contact" variant="secondary">フォームで依頼</Button>
      </div>
    </div>
  );
}

/** 採用への導線（清掃スタッフ） */
export function CleaningRecruitBand() {
  return (
    <div className="grid gap-5 rounded-sm border border-line bg-bg p-6 sm:grid-cols-[1fr_auto] sm:items-center sm:p-7">
      <div>
        <p className="num text-[12px] font-semibold uppercase tracking-[0.12em] text-accent">Recruit</p>
        <h3 className="mt-1 text-[20px] font-bold text-heading">清掃スタッフ募集｜日当9,000円〜・直行直帰・日払い申請OK</h3>
        <p className="mt-1.5 max-w-[60ch] text-[14px] leading-[1.8] text-muted">店舗・民泊・ご家庭の清掃を、1日2〜3時間の短時間から。出退勤・シフト・日払い申請はLINEで完結。未経験は先輩との同行研修から始めます。</p>
      </div>
      <div className="grid gap-2 sm:min-w-[220px]">
        <Button href="/recruit/cleaning" size="lg">募集要項を見る <Icon name="arrow" size={18} /></Button>
        <Button href={site.line.recruit} variant="secondary"><Icon name="line" size={18} />LINEで話を聞く</Button>
      </div>
    </div>
  );
}

/** 清掃の料金注意（全ページ共通） */
export function CleaningPricing() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
      <Note title={cleaningPricingNote.title}>{cleaningPricingNote.body}</Note>
      <ul className="grid gap-2 rounded-sm border border-line bg-bg p-5 text-[14px]">
        <li className="text-[12.5px] font-semibold uppercase tracking-wider text-muted">追加料金が発生しうるケース</li>
        {["通常以上の汚れの度合い（長期間未清掃など）", "深夜帯（22時〜5時）の作業", "駐車場代・有料道路代", "刈草・ゴミの処分量が多い場合"].map((t) => (
          <li key={t} className="flex items-start gap-2 text-ink"><Icon name="check" size={16} className="mt-1 shrink-0 text-accent" />{t}</li>
        ))}
        <li className="pt-1 text-[12.5px] text-muted">いずれも見積時に事前にお伝えします。</li>
      </ul>
    </div>
  );
}

export function CleaningContactBand({ title, lead }: { title: string; lead: string }) {
  return (
    <ContactBand
      title={title}
      lead={lead}
      variant="clean"
      formHref="/cleaning/contact"
      formLabel="無料で現地確認を依頼"
      lineHref={site.line.business}
      lineLabel="LINEで写真を送って相談"
      note={<>営業時間 {cleaningHours.office}／お問い合わせ受付 24時間（LINE・フォーム）。清掃のメール窓口：<a href={`mailto:${site.email.cleaning}`} className="num underline underline-offset-4">{site.email.cleaning}</a></>}
    />
  );
}

/** 店舗・民泊・屋外の下層ページ共通テンプレート */
export function CleaningSegmentPage({ s }: { s: CleaningSegment }) {
  const crumbs = [{ href: "/cleaning", label: "OUクリーンサービス" }, { href: s.path, label: s.name }];
  const others = cleaningSegments.filter((o) => o.slug !== s.slug);
  const service = {
    ...serviceJsonLd({ path: s.path, name: `${s.name}（OUクリーンサービス）`, serviceType: s.serviceType, description: s.lead, audience: s.audience, relatedTo: "/cleaning" }),
    availableChannel: { "@type": "ServiceChannel", serviceUrl: `${site.url}/cleaning/contact`, servicePhone: { "@type": "ContactPoint", telephone: `+81-${site.tel.slice(1)}` }, availableLanguage: ["ja"] },
    ...(s.priceTable
      ? {
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: s.priceTable.title,
            itemListElement: s.priceTable.rows.map((r) => ({
              "@type": "Offer",
              name: r.name,
              price: r.price,
              priceCurrency: "JPY",
              priceSpecification: { "@type": "UnitPriceSpecification", price: r.price, priceCurrency: "JPY", valueAddedTaxIncluded: true },
              description: [r.note, `作業時間の目安 ${r.time}`].filter(Boolean).join("。"),
            })),
          },
        }
      : {}),
  };

  return (
    <div data-theme="clean">
      <JsonLd data={[service, faqJsonLd(s.faq), breadcrumbJsonLd(crumbs)]} />
      <Breadcrumbs items={crumbs} />
      <PageHero
        eyebrow="OU Clean Service"
        title={s.h1}
        lead={s.lead}
        chips={s.priceTable ? [`${s.priceFrom ?? ""}（税込）`, `作業時間 ${s.timeFrom ?? ""}`, "写真で当日中に見積", "出張費無料エリアあり", "身元確認済みスタッフ"] : [site.area.cleaning, "深夜・早朝の作業に対応", "完了報告は写真で", "損害賠償保険加入", "お見積り無料"]}
      >
        <div className="flex flex-wrap gap-3">
          <Button href={site.line.business} size="lg"><Icon name="line" size={20} />{s.priceTable ? "LINEで写真を送って見積" : "LINEで写真を送って概算見積"}</Button>
          <Button href="/cleaning/contact" variant="secondary" size="lg"><Icon name="doc" size={20} />現地確認を依頼</Button>
        </div>
      </PageHero>

      <Section eyebrow="Scenes" title="こんなときにご相談ください">
        <CardGrid cols={3}>
          {s.scenes.map((sc) => <FeatureCard key={sc.title} title={sc.title} body={sc.body} />)}
        </CardGrid>
      </Section>

      <Section tone="surface" eyebrow="Tasks" title="作業内容">
        <div className="grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {s.tasks.map((t, i) => (
            <div key={t.title} className="bg-bg p-6">
              <p className="num text-[12px] font-semibold tracking-wider text-accent">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-1 text-[17px] font-bold">{t.title}</h3>
              <p className="mt-2 text-[14px] leading-[1.8] text-muted">{t.body}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="Photos" title={s.beforeAfter ? "作業の前後" : "現場の様子"} lead={s.photos.some((p) => typeof p === "string") ? "写真は順次掲載します。" : "実際の現場で撮影した写真です。お客様の情報が写らないものを掲載しています。"}>
        {s.beforeAfter ? (
          <div className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div><p className="num mb-2 text-[12px] font-semibold uppercase tracking-wider text-muted">Before</p><PhotoFrame {...asPhoto(s.photos[0])} ratio="aspect-[16/9]" /></div>
              <div><p className="num mb-2 text-[12px] font-semibold uppercase tracking-wider text-accent">After</p><PhotoFrame {...asPhoto(s.photos[1])} ratio="aspect-[16/9]" /></div>
            </div>
            {s.photos[2] && <div className="sm:max-w-[50%]"><PhotoFrame {...asPhoto(s.photos[2])} ratio="aspect-[16/9]" /></div>}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {s.photos.map((p, i) => <PhotoFrame key={typeof p === "string" ? p : p.src} {...asPhoto(p)} priority={i === 0} />)}
          </div>
        )}
      </Section>

      <Section tone="surface" eyebrow="Why OU" title={`${s.name}をOUクリーンサービスに任せる理由`}>
        <CardGrid cols={2}>
          {s.reasons.map((r, i) => <FeatureCard key={r.title} meta={String(i + 1).padStart(2, "0")} title={r.title} body={r.body} />)}
        </CardGrid>
      </Section>

      {s.priceTable ? (
        <Section eyebrow="Pricing" title={s.priceTable.title} lead="税込の総額です。作業時間の目安もあわせてご覧ください。">
          <PriceTable table={s.priceTable} />
          <div className="mt-6"><PhotoQuoteBand what={s.group === "home" ? "気になる場所" : "現場"} /></div>
        </Section>
      ) : (
        <Section eyebrow="Pricing" title="料金の考え方">
          <CleaningPricing />
        </Section>
      )}

      <Section tone="surface" eyebrow="Flow" title="ご依頼の流れ" lead="LINEで写真を送っていただくのが最短です。現地確認・お見積りは無料です。">
        <Steps items={cleaningFlow} />
      </Section>

      <Section eyebrow="FAQ" title="よくあるご質問">
        <Faq items={s.faq} />
      </Section>

      <Section tone="surface" eyebrow="Other" title="ほかの清掃メニュー">
        <CardGrid cols={3}>
          {others.map((o) => <FeatureCard key={o.slug} icon={o.icon} title={o.name} body={o.description.split("。")[0] + "。"} href={o.path} />)}
          <FeatureCard icon="report" title="OUクリーンサービス トップ" body="日常清掃・定期清掃・都度清掃・屋外作業の全メニューと、警備との同時手配について。" href="/cleaning" />
        </CardGrid>
        <div className="mt-6"><Link href="/cleaning/contact" className="inline-flex items-center gap-1 text-[14px] font-bold text-action">現地確認を依頼する <Icon name="arrow" size={16} /></Link></div>
      </Section>

      <CleaningContactBand title={`${s.name}のご相談`} lead="現場の写真と、場所・広さ・希望の頻度と時間帯をお知らせください。営業時間内は原則30分以内に一次回答します。" />
    </div>
  );
}
