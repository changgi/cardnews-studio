// lib/agents.js v5 — 스트리밍 + 타입변경 + 인라인편집 에이전트
const Anthropic = require('@anthropic-ai/sdk');
const { TONE_DESC, AUDIENCE_DESC } = require('./constants');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ── 공통 Claude 호출 (일반) ──────────────────────────────────────────
async function callClaude(system, userMsg, maxTokens = 4096, { retries = 2, signal } = {}) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    if (signal?.aborted) throw new Error('ABORTED');
    try {
      const res = await client.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: maxTokens,
        system,
        messages: [{ role: 'user', content: userMsg }],
      });
      return res.content[0].text;
    } catch (err) {
      if (err.message === 'ABORTED') throw err;
      if (attempt === retries) throw err;
      await new Promise(r => setTimeout(r, 1500 * (attempt + 1)));
    }
  }
}

// ── 스트리밍 Claude 호출 (카피 작성용) ──────────────────────────────
// onChunk(text): 텍스트 청크가 올 때마다 콜백
async function callClaudeStream(system, userMsg, maxTokens = 5500, { signal, onChunk } = {}) {
  if (signal?.aborted) throw new Error('ABORTED');
  let fullText = '';
  const stream = client.messages.stream({
    model: 'claude-sonnet-4-20250514',
    max_tokens: maxTokens,
    system,
    messages: [{ role: 'user', content: userMsg }],
  });
  for await (const event of stream) {
    if (signal?.aborted) throw new Error('ABORTED');
    if (event.type === 'content_block_delta' && event.delta?.type === 'text_delta') {
      fullText += event.delta.text;
      if (onChunk) onChunk(event.delta.text);
    }
  }
  return fullText;
}

// ── JSON 추출 (강화된 파서) ──────────────────────────────────────────
function extractJSON(raw) {
  const clean = raw
    .replace(/```json\s*/gi, '').replace(/```\s*/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim();
  let depth = 0, start = -1, end = -1;
  for (let i = 0; i < clean.length; i++) {
    if (clean[i] === '{') { if (!depth) start = i; depth++; }
    else if (clean[i] === '}') { depth--; if (!depth) { end = i; break; } }
  }
  if (start < 0 || end < 0) throw new Error('JSON 구조 없음');
  const chunk = clean.slice(start, end + 1);
  try { return JSON.parse(chunk); } catch {
    const fixed = chunk
      .replace(/,\s*([}\]])/g, '$1')
      .replace(/([{,]\s*)([a-zA-Z_][a-zA-Z0-9_]*)(\s*:)/g, '$1"$2"$3')
      .replace(/:\s*'([^']*)'/g, ': "$1"')
      .replace(/[\u201C\u201D]/g, '"');
    try { return JSON.parse(fixed); }
    catch (e) { throw new Error('JSON 파싱 실패: ' + e.message); }
  }
}

function cardGuide(n) {
  if (n <= 5)  return 'cover 1, content 2~3, closing 1';
  if (n <= 7)  return 'cover 1, content 2, stat 또는 tip 1~2, closing 1';
  if (n <= 10) return 'cover 1, content 2, stat 1, tip 1, quote 또는 checklist 1, closing 1';
  return 'cover 1, content 2~3, stat 1, tip 1~2, quote 1, checklist 또는 comparison 1, timeline 0~1, closing 1';
}

const CARD_SCHEMA = `응답 JSON:
{
  "title": "시리즈 제목 25자 이내",
  "subtitle": "부제목 40자 이내",
  "hashtags": ["#태그1","#태그2","#태그3","#태그4","#태그5"],
  "cards": [
    {
      "num": 1,
      "type": "cover",
      "headline": "20자 이내",
      "subheadline": "35자 이내",
      "body": "60자 이내",
      "cta": "15자 이내",
      "items": [],
      "left": "", "right": "",
      "steps": [],
      "design_note": "시각 포인트"
    }
  ]
}
checklist → items:["항목1","항목2","항목3"]
comparison → left/right 각 30자
timeline → steps:["1단계:설명","2단계:설명"]`;

// ══════════════════════════════════════════════════════════════════════
// Agent 0: 원문 분석 + 구조화
// ══════════════════════════════════════════════════════════════════════
async function agentAnalyzeContent(rawText, cardCount, topic, opts = {}) {
  const system = `당신은 문서 분석 및 콘텐츠 구조화 전문가입니다.
원칙: ①원문 핵심 정보 충실 반영 ②통계·수치·날짜 보존 ③논리 흐름 유지
순수 JSON만 출력.`;

  const prompt = `원문:\n"""\n${rawText}\n"""\n
${cardCount}장 카드뉴스용 구조화. 주제힌트:"${topic||'자동감지'}"
카드배분:${cardGuide(cardCount)}

{
  "detected_topic":"핵심주제",
  "key_message":"핵심메시지 한문장",
  "key_stats":["수치1","수치2"],
  "key_points":[{"point":"포인트","source_quote":"원문내용","card_type":"content"}],
  "recommended_structure":"흐름설명",
  "tone_suggestion":"원문톤분석"
}`;

  const raw = await callClaude(system, prompt, 2500, opts);
  return extractJSON(raw);
}

// ══════════════════════════════════════════════════════════════════════
// Agent 1A: 주제 기반 카피 (스트리밍)
// ══════════════════════════════════════════════════════════════════════
async function agentResearchCopy(topic, cardCount, tone, audience, brand = '', opts = {}) {
  const toneInfo     = TONE_DESC[tone]     || TONE_DESC.informative;
  const audienceInfo = AUDIENCE_DESC[audience] || AUDIENCE_DESC.general;

  const system = `당신은 10년 경력 인스타그램 카드뉴스 전문 에디터·카피라이터.
[철칙]
①첫 카드 headline은 0.3초 내 스크롤 멈추게
②"이것만 알면" 등 빈 후킹 절대 금지 — 구체적 가치 필수
③각 카드 독립적이되 전체 흐름 유지
④마지막 CTA는 구체적·행동가능

[타겟 도메인]
${audienceInfo.domain_context || '없음'}
순수 JSON만 출력.`;

  const prompt = `주제:"${topic}" / 카드수:${cardCount}장
톤:${toneInfo.label}(${toneInfo.voice}) / 후킹:${toneInfo.hook_style}
타겟:${audienceInfo.label}(${audienceInfo.desc}) / 키워드:${audienceInfo.keywords.join(',')}
브랜드:${brand||'미지정'} / 배분:${cardGuide(cardCount)}
타입: cover/content/stat/tip/quote/checklist/comparison/timeline/closing
${CARD_SCHEMA}`;

  let fullText = '';
  const raw = await callClaudeStream(system, prompt, 5500, {
    signal: opts.signal,
    onChunk: chunk => {
      fullText += chunk;
      if (opts.onChunk) opts.onChunk(chunk, fullText);
    },
  });
  return extractJSON(raw);
}

// ══════════════════════════════════════════════════════════════════════
// Agent 1B: 원문 기반 카피 (스트리밍)
// ══════════════════════════════════════════════════════════════════════
async function agentContentCopy(rawText, analysis, cardCount, tone, audience, brand = '', opts = {}) {
  const toneInfo     = TONE_DESC[tone]     || TONE_DESC.informative;
  const audienceInfo = AUDIENCE_DESC[audience] || AUDIENCE_DESC.general;

  const system = `당신은 원문 기반 카드뉴스 전문 에디터.
[원문 충실도 최우선]
①원문 내용·사실·수치 정확 반영 ②원문 없는 내용 추가 금지
③통계·수치·날짜·인명 원문 그대로 ④압축·재구성만 허용
[타겟 도메인]
${audienceInfo.domain_context || '없음'}
순수 JSON만 출력.`;

  const prompt = `[원문 분석]
- 핵심주제:${analysis.detected_topic}
- 핵심메시지:${analysis.key_message}
- 주요수치:${analysis.key_stats?.join(',')||'없음'}
- 추천구조:${analysis.recommended_structure}

[원문]
"""
${rawText}
"""

${cardCount}장 카드뉴스. 톤:${toneInfo.label}(${toneInfo.voice})
타겟:${audienceInfo.label} / 브랜드:${brand||'미지정'}
배분:${cardGuide(cardCount)}
원문에 없는 통계·사실 추가 절대 금지.
${CARD_SCHEMA}`;

  const raw = await callClaudeStream(system, prompt, 5500, {
    signal: opts.signal,
    onChunk: chunk => { if (opts.onChunk) opts.onChunk(chunk); },
  });
  return extractJSON(raw);
}

// ══════════════════════════════════════════════════════════════════════
// Agent 2A: 3패널 심사
// ══════════════════════════════════════════════════════════════════════
async function agentHookReview(copyData, topic, audience, inputMode = 'topic', opts = {}) {
  const audienceInfo = AUDIENCE_DESC[audience] || AUDIENCE_DESC.general;

  const system = `당신은 3인 콘텐츠 심사 패널.
[패널A·후킹] 바이럴 10년. 첫 카드 0.3초 스크롤 정지 여부.
[패널B·카피] 광고대행사 시니어. 언어품질·일관성·설득력.
[패널C·도메인] 타겟 독자. 정확성·적합성·실용성.
4지표 각 1~10점, total=평균, 통과기준 7.5점. 순수 JSON만.`;

  const prompt = `주제:"${topic}" / 타겟:${audienceInfo.label}
모드:${inputMode==='topic'?'주제기반':'원문기반'}
카피:
${JSON.stringify(copyData.cards?.map(c=>({num:c.num,type:c.type,headline:c.headline,body:c.body})),null,2)}

{
  "panel_a_score":8,"panel_b_score":7,"panel_c_score":8,"practical_score":7,
  "total_score":7.5,"passed":true,
  "panel_a_feedback":"","panel_b_feedback":"","panel_c_feedback":"",
  "critical_issues":[],"improvements":[],"strong_points":[]
}`;

  const raw = await callClaude(system, prompt, 1800, opts);
  return extractJSON(raw);
}

// ══════════════════════════════════════════════════════════════════════
// Agent 2B: 카피 개선
// ══════════════════════════════════════════════════════════════════════
async function agentImproveCopy(copyData, review, topic, audience, attempt = 1, rawText = '', opts = {}) {
  const audienceInfo = AUDIENCE_DESC[audience] || AUDIENCE_DESC.general;

  const system = `당신은 카피 개선 전문가.
①critical_issues 100% 수정 ②improvements 최대한 반영 ③strong_points 유지
${rawText ? '④원문 충실도 유지 — 원문 없는 내용 추가 금지' : ''}
${attempt > 1 ? '⚠️ 이전보다 더 과감하게 수정.' : ''}
순수 JSON만.`;

  const prompt = `주제:"${topic}" / 타겟:${audienceInfo.label}
${rawText ? `[원문]\n"""\n${rawText.slice(0,2500)}\n"""\n` : ''}
원본:${JSON.stringify(copyData,null,2)}
피드백: 후킹:${review.panel_a_feedback} / 카피:${review.panel_b_feedback} / 도메인:${review.panel_c_feedback}
반드시수정:${review.critical_issues?.join(' / ')}
현재 ${review.total_score}/10 → 목표 7.5+
원본과 동일 JSON 구조로 반환.`;

  const raw = await callClaude(system, prompt, 5500, opts);
  return extractJSON(raw);
}

// ══════════════════════════════════════════════════════════════════════
// Agent 3: 구조·흐름 검토
// ══════════════════════════════════════════════════════════════════════
async function agentStructureReview(copyData, audience, opts = {}) {
  const audienceInfo = AUDIENCE_DESC[audience] || AUDIENCE_DESC.general;

  const system = `당신은 인스타그램 콘텐츠 UX 전문가.
①카드간흐름 ②독자유지력 ③정보밀도 ④타입다양성(같은타입연속2장금지)
⑤CTA적합성 ⑥톤일관성. 순수 JSON만.`;

  const prompt = `타겟:${audienceInfo.label}
${JSON.stringify(copyData,null,2)}

{
  "flow_score":8,"retention_score":7,"diversity_score":9,"overall_score":8,
  "approved":true,
  "issues_found":[],"edits_made":[],
  "final_summary":"평가 한 줄",
  "final_copy":{/* 전체 구조 */}
}
overall_score>=7.0이면 approved:true`;

  const raw = await callClaude(system, prompt, 5500, opts);
  return extractJSON(raw);
}

// ══════════════════════════════════════════════════════════════════════
// Agent 4: 캡션·해시태그 (병렬)
// ══════════════════════════════════════════════════════════════════════
async function agentCaptionOptimize(copyData, topic, audience, opts = {}) {
  const audienceInfo = AUDIENCE_DESC[audience] || AUDIENCE_DESC.general;

  const system = `당신은 인스타그램 SEO·알고리즘 전문가. 순수 JSON만.`;
  const prompt = `주제:"${topic}" / 타겟:${audienceInfo.label}
제목:${copyData.title} / 헤드라인:${copyData.cards?.map(c=>c.headline).join(', ')}

{
  "hashtags_primary":["#태그"],
  "hashtags_secondary":["#태그"],
  "hashtags_niche":["#태그"],
  "post_caption":"게시글 본문 이모지포함 3~4줄",
  "first_comment":"첫댓글 해시태그",
  "best_posting_times":["평일 오전 7-9시"],
  "engagement_tip":"참여율팁"
}`;

  const raw = await callClaude(system, prompt, 1800, opts);
  return extractJSON(raw);
}

// ══════════════════════════════════════════════════════════════════════
// Agent 5: 개별 카드 재생성
// ══════════════════════════════════════════════════════════════════════
async function agentRegenerateCard(cardIndex, existingCard, allCards, topic, audience, tone, reason = '', rawText = '', opts = {}) {
  const audienceInfo = AUDIENCE_DESC[audience] || AUDIENCE_DESC.general;
  const toneInfo     = TONE_DESC[tone]         || TONE_DESC.informative;
  const context      = allCards.filter((_, i) => i !== cardIndex).map(c => `[${c.num}] ${c.type}: ${c.headline}`).join('\n');

  const system = `당신은 카드뉴스 카피라이터. 단일 카드 재작성. 순수 JSON만.`;
  const prompt = `주제:"${topic}" / 타겟:${audienceInfo.label} / 톤:${toneInfo.label}
재생성이유:${reason||'품질개선'}
${rawText?`[원문참조]\n"""\n${rawText.slice(0,1800)}\n"""\n`:''}
전체컨텍스트:\n${context}
현재카드(${cardIndex+1}번·${existingCard.type}):
${JSON.stringify(existingCard,null,2)}
이 카드만 개선하여 동일 JSON 구조로. 전체흐름 일관성 유지.`;

  const raw = await callClaude(system, prompt, 1800, opts);
  const result = extractJSON(raw);
  result.num  = existingCard.num;
  result.type = result.type || existingCard.type;
  return result;
}

// ══════════════════════════════════════════════════════════════════════
// Agent 6 (NEW): 카드 타입 변경
// ══════════════════════════════════════════════════════════════════════
async function agentChangeCardType(existingCard, allCards, newType, topic, audience, tone, rawText = '', opts = {}) {
  const audienceInfo = AUDIENCE_DESC[audience] || AUDIENCE_DESC.general;
  const toneInfo     = TONE_DESC[tone]         || TONE_DESC.informative;

  const typeGuide = {
    cover:      '표지: headline(강렬, 20자), subheadline(35자), body(60자), cta(15자)',
    content:    '내용: headline(핵심주장, 20자), subheadline(보조설명), body(상세내용 60자), cta(15자)',
    stat:       '통계: headline(주제), body에 구체수치포함 "XX% 또는 XX만명" 형식',
    tip:        '팁: headline(팁주제), items:["팁1","팁2","팁3","팁4"] 4개',
    quote:      '인용: headline(인용문 자체, 강렬하게), subheadline(출처), body(해설)',
    checklist:  '체크리스트: headline(주제), items:["□항목1","□항목2","□항목3"] 3~5개',
    comparison: '비교: headline(비교주제), left(비교A 30자), right(비교B 30자), subheadline(결론)',
    timeline:   '타임라인: headline(프로세스명), steps:["1단계:설명","2단계:설명"] 4~6개',
    closing:    '마무리: headline(핵심메시지), subheadline(부메시지), cta(행동유도 15자)',
  };

  const system = `당신은 카드뉴스 카피라이터. 기존 카드를 다른 타입으로 변환. 순수 JSON만.`;
  const prompt = `주제:"${topic}" / 타겟:${audienceInfo.label} / 톤:${toneInfo.label}
${rawText?`[원문참조]\n"""\n${rawText.slice(0,1500)}\n"""\n`:''}

기존 카드:
${JSON.stringify(existingCard,null,2)}

변환할 타입: "${newType}"
타입 가이드: ${typeGuide[newType]||newType}

기존 카드의 핵심 내용을 "${newType}" 형식에 맞게 재작성하세요.
num과 새 type을 포함한 완전한 카드 JSON 반환.`;

  const raw = await callClaude(system, prompt, 1800, opts);
  const result = extractJSON(raw);
  result.num  = existingCard.num;
  result.type = newType;
  return result;
}

// ══════════════════════════════════════════════════════════════════════
// Agent 7 (NEW): 인라인 편집 후 카드 재렌더 데이터 정제
// (텍스트 편집만으로 이미 처리되지만 검증·정제가 필요할 때)
// ══════════════════════════════════════════════════════════════════════
async function agentValidateEdit(editedCard, originalCard, topic, opts = {}) {
  const system = `당신은 카드뉴스 품질 검수자. 편집된 카드 데이터를 검증·정제. 순수 JSON만.`;
  const prompt = `주제:"${topic}"
원본:${JSON.stringify(originalCard,null,2)}
편집:${JSON.stringify(editedCard,null,2)}

편집 내용을 유지하되, 다음을 검증:
①headline 20자 초과 시 압축 ②body 70자 초과 시 압축
③items가 있으면 각 25자 이내 ④빈 필드 정리
편집된 카드와 동일 구조로 반환.`;

  const raw = await callClaude(system, prompt, 1500, opts);
  return extractJSON(raw);
}

module.exports = {
  agentAnalyzeContent,
  agentResearchCopy,
  agentContentCopy,
  agentHookReview,
  agentImproveCopy,
  agentStructureReview,
  agentCaptionOptimize,
  agentRegenerateCard,
  agentChangeCardType,
  agentValidateEdit,
  extractJSON,
};
