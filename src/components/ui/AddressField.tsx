"use client";

import { useId, useRef, useState } from "react";
import { cx } from "./primitives";

/**
 * 住所入力（郵便番号 → 住所の自動入力 → 番地を続けて入力）。
 * - 郵便番号7桁を入れると zipcloud（日本郵便データ）から都道府県・市区町村・町域を引いて住所欄に入れる。候補が複数あれば選んでもらう
 * - 住所欄は自動入力後もそのまま編集できる（番地・建物名を続けて打つ）
 * - mode:
 *   full … 郵便番号・住所とも必須。番地（数字）まで求める（会社所在地・清掃の現場）
 *   site … 住所は必須だが「未確定（市区町村まで）」を選べる。工事前で住所が出ていない現場向け（警備の現場）
 * - サーバーには `${name}`（住所）・`${name}Zip`（郵便番号）・`${name}Status`（未確定のとき）が届く
 */
type Candidate = { address1: string; address2: string; address3: string };

const inputClass = "h-[46px] w-full rounded-sm border border-line bg-bg px-3.5 py-2.5 text-[15px] leading-[1.5] text-ink placeholder:text-muted/70 focus:border-action focus:outline-none focus:ring-2 focus:ring-action/30";

export function AddressField({ name, label, mode = "full", hint, placeholder, autoComplete }: { name: string; label: string; mode?: "full" | "site"; hint?: string; placeholder?: string; autoComplete?: "street-address" | "off" }) {
  const uid = useId();
  const [zip, setZip] = useState("");
  const [address, setAddress] = useState("");
  const [undecided, setUndecided] = useState(false);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "notfound" | "error">("idle");
  const addressRef = useRef<HTMLInputElement>(null);
  const lastFilled = useRef("");

  const applyCandidate = (c: Candidate) => {
    const base = `${c.address1}${c.address2}${c.address3}`;
    // 自動入力した部分だけを置き換え、利用者が続けて打った番地は残す
    setAddress((cur) => (cur === "" || cur === lastFilled.current ? base : cur.startsWith(lastFilled.current) ? base + cur.slice(lastFilled.current.length) : base));
    lastFilled.current = base;
    setCandidates([]);
    requestAnimationFrame(() => {
      const el = addressRef.current;
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    });
  };

  const onZipChange = async (raw: string) => {
    const digits = raw.replace(/[^0-9０-９]/g, "").replace(/[０-９]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 0xfee0)).slice(0, 7);
    setZip(digits.length > 3 ? `${digits.slice(0, 3)}-${digits.slice(3)}` : digits);
    setCandidates([]);
    if (digits.length !== 7) { setStatus("idle"); return; }
    setStatus("loading");
    try {
      const res = await fetch(`https://zipcloud.ibsnet.co.jp/api/search?zipcode=${digits}`);
      const json = (await res.json()) as { results: Candidate[] | null };
      const results = json.results ?? [];
      if (results.length === 0) { setStatus("notfound"); return; }
      setStatus("idle");
      if (results.length === 1) applyCandidate(results[0]);
      else setCandidates(results);
    } catch {
      setStatus("error");
    }
  };

  const zipId = `${uid}-zip`;
  const addrId = name;
  const requireBanchi = mode === "full";
  const zipRequired = mode === "full" || !undecided;

  return (
    <div className="grid content-start gap-1.5">
      <p className="text-[13.5px] font-semibold text-ink">
        {label}
        <span className="num ml-1.5 inline-block rounded-sm bg-engi px-1.5 py-0.5 text-[10.5px] font-bold leading-[1.3] text-white">必須</span>
      </p>
      <div className="grid gap-2 sm:grid-cols-[180px_1fr] sm:items-start">
        <div className="grid content-start gap-1">
          <label htmlFor={zipId} className="text-[12px] text-muted">郵便番号{!zipRequired && "（任意）"}</label>
          <input
            id={zipId}
            name={`${name}Zip`}
            value={zip}
            onChange={(e) => onZipChange(e.target.value)}
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="860-0811"
            required={zipRequired}
            pattern="\d{3}-?\d{4}"
            title="郵便番号を7桁で入力してください"
            className={cx(inputClass, "num")}
            aria-describedby={`${uid}-zipmsg`}
          />
          <p id={`${uid}-zipmsg`} className="min-h-[1.2em] text-[12px] text-muted" aria-live="polite">
            {status === "loading" && "住所を検索中…"}
            {status === "notfound" && "該当する住所が見つかりません。住所を直接入力してください"}
            {status === "error" && "住所の自動入力に失敗しました。住所を直接入力してください"}
            {status === "idle" && zip.length < 8 && "7桁で住所が入ります"}
          </p>
        </div>
        <div className="grid content-start gap-1">
          <label htmlFor={addrId} className="text-[12px] text-muted">住所{requireBanchi ? "（番地まで）" : undecided ? "（市区町村まで）" : "（番地まで。未確定なら市区町村まで）"}</label>
          <input
            ref={addressRef}
            id={addrId}
            name={name}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            autoComplete={autoComplete ?? "street-address"}
            placeholder={placeholder ?? (undecided ? "例：熊本市東区" : "例：熊本市中央区本荘1-2-3 ◯◯ビル2F")}
            required
            pattern={requireBanchi || !undecided ? ".*[0-9０-９].*" : undefined}
            title={requireBanchi || !undecided ? "番地まで入力してください（住所が未確定の場合は下の「未確定」を選んでください）" : undefined}
            className={inputClass}
          />
        </div>
      </div>
      {candidates.length > 1 && (
        <div className="grid gap-1.5 rounded-sm border border-accent bg-accent-soft p-3" role="group" aria-label="住所の候補">
          <p className="text-[12.5px] font-semibold text-heading">この郵便番号には複数の町域があります。選んでください</p>
          <div className="flex flex-wrap gap-2">
            {candidates.map((c) => (
              <button key={c.address1 + c.address2 + c.address3} type="button" onClick={() => applyCandidate(c)} className="rounded-sm border border-line bg-bg px-3 py-1.5 text-[13.5px] text-ink hover:border-action">
                {c.address1}{c.address2}{c.address3}
              </button>
            ))}
          </div>
        </div>
      )}
      {mode === "site" && (
        <label className="flex w-fit cursor-pointer items-center gap-2 rounded-sm border border-line bg-bg px-3 py-2 text-[13.5px] has-[:checked]:border-action has-[:checked]:bg-accent-soft">
          <input type="checkbox" name={`${name}Status`} value="未確定（市区町村まで）" checked={undecided} onChange={(e) => setUndecided(e.target.checked)} className="h-4 w-4 accent-[var(--action)]" />
          住所はまだ未確定（市区町村まで分かる）
        </label>
      )}
      {hint && <p className="text-[12.5px] text-muted">{hint}</p>}
    </div>
  );
}
