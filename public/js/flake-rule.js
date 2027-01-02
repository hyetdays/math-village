(() => {
/* 눈송이 공방(프랙탈 섬): 여섯모 종이를 12겹으로 접어 오린 자국을 글자로 적는 약속. 서버와 브라우저가 함께 씁니다.
 * 글자: 종이 색 한 자(0~5) + 오린 자국들. 자국은 점(.)으로 나눕니다.
 *   ~xxyyxxyy…  가위로 오린 모양의 꼭짓점들(3~24개, 하나에 네 글자)
 *   axxyys      찍은 모양(a 동그라미, b 세모, c 물방울, d 하트, e 마름모), 자리와 크기(0~2)
 * 자리는 접은 종이(가운데가 (0, 0), 위로 1, 좌우로 15도씩)에서 재고 4096칸으로 나눕니다.
 * keep: 간직할 수 있는 장수, hang: 집 창에 거는 장수, tree: 나무에 보이는 장수, mine: 한 사람이 나무에 걸 수 있는 장수, day: 하루 첫 눈송이 점수, quiz·pt: 모양 맞히기 하루 횟수와 점수, give: 하루에 선물할 수 있는 장수
 * ready: 다 만들어서 열어도 되면 1. open: 여는 날(한국 시각 0시), late: 늦어도 여는 날. 여는 날 바로 전 하루 안에 마을 시설이 완성됐으면 그때부터 하루를 비우고 엽니다. 한번 열면 그 뒤에 시설이 완성돼도 닫히지 않습니다 */
const FLAKE = { paper: ['#ffffff', '#cfe9ff', '#ffd9e6', '#fff0b8', '#d8f3dc', '#e5dbff'], cuts: 24, size: 700, keep: 12, hang: 3, tree: 27, day: 10, quiz: 3, pt: 10, mine: 3, give: 10, ready: 1, open: Date.UTC(2027, 0, 5, 15), late: Date.UTC(2027, 0, 7, 15) };
const goodFlake = s => typeof s === 'string' && s.length <= FLAKE.size && /^[0-5](?:\.(?:~(?:[\w-]{4}){3,24}|[a-e][\w-]{4}[0-2]))*$/.test(s) && s.split('.').length - 1 <= FLAKE.cuts;
/* done: 다 지은 시설 [[번호, 완성된 때], …] */
const flakeOpen = (now, done = []) => !!FLAKE.ready && (now >= FLAKE.late || (now >= FLAKE.open && !done.some(o => o[1] < FLAKE.open && now - o[1] < 864e5)));
Object.assign(window.MV, { FLAKE, goodFlake, flakeOpen });
})();
