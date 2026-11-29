const assert = require("node:assert/strict");
const { classifyIntent, responseFor, COPY } = require("../concierge.js");

const cases = [
  ["숨을 쉴 수 없어요", "life"],
  ["숨쉬기 어렵고 보험이 없어요", "life"],
  ["목이 부어요", "life"],
  ["삼키기 어려워요", "life"],
  ["삼킬 수가 없어요", "life"],
  ["숨이 안 쉬어져요", "life"],
  ["숨을 못 쉬겠어요", "life"],
  ["숨이 가빠요", "life"],
  ["숨이 차요", "life"],
  ["호흡이 가빠요", "life"],
  ["피가 멈추지 않아요", "life"],
  ["피가 안 멎어요", "life"],
  ["기도가 막혀요", "life"],
  ["911 dental appointment", "life"],
  ["I can't breathe and I'm on Medicare", "life"],
  ["difficulty swallowing", "life"],
  ["bleeding won't stop", "life"],
  ["My throat is swollen", "life"],
  ["shortness of breath", "life"],
  ["out of breath", "life"],
  ["I am breathless", "life"],
  ["can’t catch my breath", "life"],
  ["I can't catch my breath", "life"],
  ["severe facial trauma", "life"],
  ["메디케어 가입자인데 응급치통이 있어요", "urgent"],
  ["금요일인데 심한 치통이 있어요", "urgent"],
  ["이빨이 아파요", "urgent"],
  ["잇몸이 붓고 통증이 있어요", "urgent"],
  ["보험이 없는데 치아가 깨졌어요", "urgent"],
  ["Can I book an emergency appointment?", "urgent"],
  ["My tooth hurts and I have VA", "urgent"],
  ["How much is a broken tooth repair?", "urgent"],
  ["$49 임플란트", "implant"],
  ["$449 미백", "whitening"],
  ["투명 교정", "aligners"],
  ["보험이 없어요", "membership"],
  ["Oak Hill Smiles", "membership"],
  ["한국어 신규 환자 양식", "forms"],
  ["Do you have Korean patient forms?", "forms"],
  ["보험이 적용되나요?", "insurance"],
  ["메디케어 어드밴티지", "insurance"],
  ["재향군인 진료", "insurance"],
  ["carecredit", "payment"],
  ["할부 가능해요?", "payment"],
  ["어린이 진료", "kids"],
  ["한국어 예약", "booking"],
  ["한국어 상담 가능해요?", "language"],
  ["주소와 주차", "location"],
  ["목요일 진료 시간", "hours"],
  ["What is your address?", "location"],
  ["What hours are you open?", "hours"],
  ["Hi, tell me something", "fallback"],
  ["", "empty"],
];
for (const [query, expected] of cases) {
  assert.equal(classifyIntent(query), expected, JSON.stringify(query));
}
assert.equal(responseFor("보험", "en").language, "ko");
assert.equal(responseFor("insurance", "ko").language, "ko");
assert.equal(responseFor("insurance", "en").language, "en");
for (const language of ["en", "ko"]) {
  assert.match(COPY[language].replies.life, /911/);
  assert.match(COPY[language].replies.urgent, /770-251-8767/);
  assert.doesNotMatch(COPY[language].replies.life + COPY[language].replies.urgent, /instant confirmation|same.day|guarantee/i);
  assert.equal(responseFor("unexpected query <script>private</script>", language).message, COPY[language].replies.fallback);
}
console.log(`PASS: ${cases.length} topic cases, language and fixed-response safeguards`);
