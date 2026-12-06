// agents/posting.js — 풀 퍼널 포스팅 자동화 에이전트
'use strict';

const PLATFORM_SPECS = {
  instagram: { maxImages:10, captionLimit:2200, hashtagLimit:30, optimalPost:['08:00','09:00','19:00','21:00'] },
  threads:   { maxImages:10, captionLimit:500,  hashtagLimit:0,  optimalPost:['08:00','12:00','20:00'] },
  kakao:     { maxImages:5,  captionLimit:1000, hashtagLimit:5,  optimalPost:['09:00','12:00','18:00'] },
};

// ══ 캡션 생성 ════════════════════════════════════════════════════════
function generateCaption({ cards, topic, series, brandName, platform = 'instagram' }) {
  const spec   = PLATFORM_SPECS[platform] || PLATFORM_SPECS.instagram;
  const cover  = cards[0] || {};
  const closing= cards[cards.length - 1] || {};
  const insights = cards.filter(c => ['stat','quote','tip'].includes(c.type)).slice(0,2).map(c => c.headline);

  if (platform === 'threads') {
    const hook = (cover.headline || topic || '').replace('\n',' ');
    const insight = insights[0] || '';
    return `${hook}\n\n${insight}\n\n${closing.cta || '저장해두세요'}`.slice(0, spec.captionLimit);
  }

  // Instagram
  const lines = [
    (cover.headline || topic).replace('\n',' '),
    '',
    ...insights.map(i => i.length > 40 ? i.slice(0,40)+'...' : i),
    '',
    '← 카드를 스와이프해서 전체 내용을 확인하세요',
    '',
    '─ ─ ─ ─ ─',
    '',
    generateHashtags({ topic, series, brandName }).join(' '),
  ];
  return lines.join('\n').slice(0, spec.captionLimit);
}

function generateHashtags({ topic, series, brandName }) {
  const base = ['#카드뉴스','#인스타그램','#인사이트'];
  const seriesTags = {
    THE_PERSON: ['#인물','#스토리','#리더십','#창업'],
    THE_METHOD: ['#방법론','#실무팁','#성장','#직장인'],
    THE_DATA:   ['#데이터','#통계','#트렌드','#분석'],
    THE_LESSON: ['#교훈','#실패','#성장','#배움'],
  };
  const topicTags = (topic||'').replace(/[^\w가-힣\s]/g,'').split(/\s+/).filter(w=>w.length>=2).slice(0,4).map(w=>`#${w}`);
  const all = [...base, ...(seriesTags[series]||[]), ...topicTags, brandName?`#${brandName.replace(/[^가-힣\w]/g,'')}`:null].filter(Boolean);
  return [...new Set(all)].slice(0, 30);
}

// ══ 최적 포스팅 시간 ═════════════════════════════════════════════════
function getOptimalPostTime(platform = 'instagram', preferredDate = null) {
  const spec = PLATFORM_SPECS[platform] || PLATFORM_SPECS.instagram;
  const now  = preferredDate ? new Date(preferredDate) : new Date();
  for (const t of spec.optimalPost) {
    const [h,m] = t.split(':').map(Number);
    const slot = new Date(now); slot.setHours(h,m,0,0);
    if (slot > now) return { datetime: slot.toISOString(), displayTime: `오늘 ${t}`, platform };
  }
  const tmr = new Date(now); tmr.setDate(tmr.getDate()+1);
  const [h,m] = spec.optimalPost[0].split(':').map(Number);
  tmr.setHours(h,m,0,0);
  return { datetime: tmr.toISOString(), displayTime: `내일 ${spec.optimalPost[0]}`, platform };
}

// ══ Instagram Graph API ══════════════════════════════════════════════
async function postToInstagram({ imagePaths, caption, scheduleTime = null }) {
  const token    = process.env.INSTAGRAM_ACCESS_TOKEN;
  const igUserId = process.env.INSTAGRAM_BUSINESS_ID;
  if (!token || !igUserId) {
    return { status:'config_needed', message:'.env에 INSTAGRAM_ACCESS_TOKEN, INSTAGRAM_BUSINESS_ID 필요', steps:['1. Meta Business Suite → 인스타그램 연동','2. Graph API Explorer에서 access_token 발급','3. .env에 추가 후 재실행'] };
  }
  try {
    const mediaIds = [];
    for (const p of imagePaths) {
      const url = await toPublicUrl(p);
      const r = await (await fetch(`https://graph.facebook.com/v19.0/${igUserId}/media`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({image_url:url,is_carousel_item:true,access_token:token})})).json();
      if (r.id) mediaIds.push(r.id);
    }
    const container = await (await fetch(`https://graph.facebook.com/v19.0/${igUserId}/media`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({media_type:'CAROUSEL',children:mediaIds.join(','),caption,access_token:token})})).json();
    const pub = { creation_id:container.id, access_token:token };
    if (scheduleTime) { pub.scheduled_publish_time=Math.floor(new Date(scheduleTime).getTime()/1000); pub.status='SCHEDULED'; }
    const published = await (await fetch(`https://graph.facebook.com/v19.0/${igUserId}/media_publish`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(pub)})).json();
    return { status:'success', postId:published.id, platform:'instagram', scheduled:scheduleTime||'immediately' };
  } catch(e) { return { status:'error', message:e.message }; }
}

// ══ Threads API ══════════════════════════════════════════════════════
async function postToThreads({ imagePaths, caption }) {
  const token  = process.env.THREADS_ACCESS_TOKEN;
  const userId = process.env.THREADS_USER_ID;
  if (!token || !userId) return { status:'config_needed', message:'.env에 THREADS_ACCESS_TOKEN, THREADS_USER_ID 필요' };
  try {
    const imgUrl = await toPublicUrl(imagePaths[0]);
    const container = await (await fetch(`https://graph.threads.net/v1.0/${userId}/threads`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({media_type:'IMAGE',image_url:imgUrl,text:caption,access_token:token})})).json();
    const published = await (await fetch(`https://graph.threads.net/v1.0/${userId}/threads_publish`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({creation_id:container.id,access_token:token})})).json();
    return { status:'success', postId:published.id, platform:'threads' };
  } catch(e) { return { status:'error', message:e.message }; }
}

async function toPublicUrl(localPath) {
  if (process.env.AWS_BUCKET)      return uploadToS3(localPath);
  if (process.env.CLOUDINARY_NAME) return uploadToCloudinary(localPath);
  const base = process.env.PUBLIC_BASE_URL || 'http://localhost:3009';
  return `${base}/outputs/${localPath.split('/').pop()}`;
}

async function uploadToS3(localPath) {
  const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
  const fs = require('fs');
  const client = new S3Client({ region: process.env.AWS_REGION||'ap-northeast-2' });
  const key = `cardnews/${Date.now()}_${localPath.split('/').pop()}`;
  await client.send(new PutObjectCommand({ Bucket:process.env.AWS_BUCKET, Key:key, Body:fs.readFileSync(localPath), ContentType:'image/jpeg', ACL:'public-read' }));
  return `https://${process.env.AWS_BUCKET}.s3.amazonaws.com/${key}`;
}

async function uploadToCloudinary(localPath) {
  const FormData = require('form-data');
  const fs = require('fs');
  const form = new FormData();
  form.append('file', fs.createReadStream(localPath));
  form.append('upload_preset', process.env.CLOUDINARY_PRESET||'cardnews');
  const r = await (await fetch(`https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_NAME}/image/upload`,{method:'POST',body:form})).json();
  return r.secure_url;
}

// ══ 풀 퍼널 오케스트레이터 ════════════════════════════════════════════
async function runPostingAgent({ cards, imagePaths, topic, series, brandName, platforms = ['instagram'], autoSchedule = true }) {
  const results = {};
  for (const platform of platforms) {
    const caption = generateCaption({ cards, topic, series, brandName, platform });
    const scheduleTime = autoSchedule ? getOptimalPostTime(platform).datetime : null;
    let r;
    if      (platform === 'instagram') r = await postToInstagram({ imagePaths, caption, scheduleTime });
    else if (platform === 'threads')   r = await postToThreads({ imagePaths, caption });
    else                               r = { status:'unsupported' };
    results[platform] = { caption, scheduleTime, ...r };
  }
  const summary = Object.entries(results).map(([p,r]) =>
    r.status==='success'       ? `✅ ${p}: 완료 (${r.scheduled||'now'})` :
    r.status==='config_needed' ? `⚙️ ${p}: API 설정 필요` :
    `❌ ${p}: ${r.message}`
  ).join('\n');
  return { success: Object.values(results).every(r=>r.status!=='error'), results, summary };
}

module.exports = { generateCaption, generateHashtags, getOptimalPostTime, postToInstagram, postToThreads, runPostingAgent, PLATFORM_SPECS };
