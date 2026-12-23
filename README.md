# 수학 마을 서버 버전

링크만 있으면 로그인 없이 누구나 들어와서 함께 노는 수학 마을입니다.
서버는 Cloudflare의 무료 요금제에서 돌아갑니다. 설치는 웹 화면에서 누르기만 하면 되고, 컴퓨터로 하는 것이 편합니다.

## 1. GitHub에 파일 올리기

1. 받은 zip 파일의 압축을 풉니다.
2. github.com 에 가입하거나 로그인하고, 오른쪽 위 **+ → New repository** 를 누릅니다.
3. Repository name에 `math-village` 를 적고 **Create repository** 를 누릅니다. Public, Private 어느 쪽이든 됩니다.
4. 다음 화면에서 **uploading an existing file** 을 누릅니다.
5. 압축을 푼 `math-village` 폴더를 **열고, 그 안에 있는 것을 모두** 골라 끌어다 놓습니다. 폴더째로 올리면 안 됩니다.
6. 파일이 다 올라가면 아래쪽 **Commit changes** 를 누릅니다.

올린 뒤 첫 화면에 `public`, `src`, `wrangler.jsonc` 가 바로 보이면 잘된 것입니다.

## 2. Cloudflare에 연결하기

1. dash.cloudflare.com 에 가입하거나 로그인합니다. 요금제는 Free를 고릅니다.
2. 왼쪽 메뉴에서 **Workers & Pages → Create application** 을 누르고 **GitHub** (또는 Import a repository)를 고릅니다.
3. GitHub 연결을 허락하고 `math-village` 저장소를 고릅니다.
4. 이름이 `math-village` 인지 확인하고, 나머지는 그대로 둔 채 **Save and Deploy** 를 누릅니다.
5. 1~2분 뒤 `https://math-village.내이름.workers.dev` 모양의 주소가 나옵니다. **이 주소가 친구들에게 보낼 링크입니다.**

## 3. 관리자 코드 정하기 (선택)

나쁜 이름이나 장난 기록을 지우고 싶을 때만 필요합니다.

1. Cloudflare에서 `math-village` → **Settings → Variables and Secrets → Add** 를 누릅니다.
2. 종류는 **Secret**, 이름은 `ADMIN_CODE`, 값은 나만 아는 긴 글자(8자 이상, 12자 이상 권장)로 정하고 저장합니다.
3. 게임의 캐릭터 만들기 화면에서 **다른 코드로 이어하기** 를 누르고 그 값을 넣으면 관리자가 됩니다.
   순위와 사람 목록에 **지우기** 단추가 생깁니다. 지운 기록은 되돌릴 수 없습니다. 새로고침하면 관리자가 풀립니다.

## 알아 둘 것

- **점수와 집**은 서버에 저장됩니다. 같은 기기, 같은 브라우저로 들어오면 저절로 이어집니다.
- **다른 기기**에서 이어 하려면 캐릭터 만들기 화면의 **이어하기 코드**를 넣습니다. 브라우저 기록을 지우면 코드도 사라지니 적어 두세요.
- 카카오톡에서 링크를 누르면 카카오톡 안의 브라우저로 열려서, 크롬이나 사파리와는 다른 사람으로 처리됩니다. 이때도 코드를 넣으면 이어집니다.
- 한꺼번에 100명까지 들어올 수 있습니다. 공터는 섬마다 8곳이고, 빈 공터가 얼마 남지 않으면 새 섬이 저절로 열립니다(섬 25개, 집 200채까지).
- 무료 요금제의 하루 사용량을 넘으면 접속이 막혔다가 한국 시간 오전 9시에 풀립니다. 요금이 저절로 나가지는 않습니다.
- 링크를 아는 사람은 누구나 들어와 말할 수 있습니다. 흔한 나쁜 말은 가려지지만 완벽하지 않습니다.

## 게임을 고쳤을 때

GitHub 저장소에서 **Add file → Upload files** 로 새 파일을 같은 자리에 올리면 Cloudflare가 저절로 다시 올립니다. 점수와 집은 그대로 남습니다.
이때 `src/rules.js` 의 `VERSION` 과 `public/js/net.js` 의 `VER` 를 같은 새 값으로 바꾸면, 게임을 켜 둔 사람들도 저절로 새 화면으로 바뀝니다.
`wrangler.jsonc` 의 `name` 과 `migrations` 는 바꾸지 마세요. 바꾸면 기록이 이어지지 않을 수 있습니다.

## 잘 안 될 때

- **설치가 실패했다고 나와요**: GitHub 첫 화면에 `wrangler.jsonc` 가 바로 보이는지, Cloudflare의 이름이 `math-village` 인지 확인하세요.
- **화면은 나오는데 혼자예요**: 새로고침해 보세요. 학교나 회사 인터넷이 실시간 연결(WebSocket)을 막는 경우도 있으니 휴대폰 데이터로도 확인해 보세요.

## 파일 구성 (개발자용)

- `src/server.js` 접속과 저장, `src/rules.js` 점수·값 규칙, `public/` 게임 화면
- 내 컴퓨터에서 실행: `npm install` 뒤 `npm run dev`
- 점수나 값을 바꾸면 `src/rules.js` 와 `public/js` 를 함께 고치고 `npm test` 로 확인
